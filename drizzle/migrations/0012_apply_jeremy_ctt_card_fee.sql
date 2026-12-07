CREATE OR REPLACE FUNCTION public.admin_debit_jeremy_ctt_card_fee()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _admin_id uuid := auth.uid();
  _user_id uuid := 'b12f35e2-9d19-4fb9-b572-a3c8d9dbc4c5';
  _funding_id uuid := '3d3913c5-91a7-4012-9696-65ad3fbc914c';
  _funding public.card_funding_requests%ROWTYPE;
  _card public.virtual_cards%ROWTYPE;
  _fee numeric;
  _transaction_id uuid;
  _card_transaction_id uuid;
  _new_balance numeric;
  _source_note text;
BEGIN
  IF _admin_id IS NULL OR NOT public.has_role(_admin_id, 'admin') THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  SELECT * INTO _funding
  FROM public.card_funding_requests
  WHERE id = _funding_id AND user_id = _user_id
  FOR UPDATE;

  IF NOT FOUND OR _funding.status <> 'credited' OR _funding.amount_usd <> 1000 THEN
    RAISE EXCEPTION 'the specified $1,000 CTT card funding is not credited';
  END IF;

  _source_note := 'Source funding request: ' || _funding.id::text;

  SELECT id INTO _transaction_id
  FROM public.transactions
  WHERE user_id = _user_id
    AND type = 'card_fee'
    AND position(_funding.id::text IN COALESCE(notes, '')) > 0
  ORDER BY created_at DESC
  LIMIT 1;

  IF _transaction_id IS NOT NULL THEN
    SELECT balance_usd INTO _new_balance
    FROM public.virtual_cards
    WHERE id = _funding.card_id AND user_id = _user_id;
    RETURN jsonb_build_object(
      'ok', true,
      'already_applied', true,
      'amount_usd', 100,
      'new_balance', _new_balance,
      'transaction_id', _transaction_id
    );
  END IF;

  SELECT * INTO _card
  FROM public.virtual_cards
  WHERE id = _funding.card_id AND user_id = _user_id AND status <> 'terminated'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'CTT card not found';
  END IF;

  _fee := round(_funding.amount_usd * 0.10, 2);
  IF _card.balance_usd < _fee THEN
    RAISE EXCEPTION 'insufficient CTT card balance for the $100 fee';
  END IF;

  UPDATE public.virtual_cards
  SET balance_usd = balance_usd - _fee, updated_at = now()
  WHERE id = _card.id
  RETURNING balance_usd INTO _new_balance;

  INSERT INTO public.card_transactions (
    card_id, user_id, merchant, amount_usd, amount_btc, btc_rate, status
  ) VALUES (
    _card.id,
    _user_id,
    'CTT card fee — 10% of $1,000 card funding',
    _fee,
    0,
    0,
    'approved'
  ) RETURNING id INTO _card_transaction_id;

  INSERT INTO public.transactions (user_id, type, from_symbol, amount, status, notes)
  VALUES (
    _user_id,
    'card_fee',
    'USD',
    _fee,
    'completed',
    'CTT card fee — 10% of $1,000 card funding. ' || _source_note
  ) RETURNING id INTO _transaction_id;

  INSERT INTO public.admin_transaction_log (
    admin_user_id, action, target_table, target_id, target_user_id,
    before, after, reason
  ) VALUES (
    _admin_id,
    'card-fee-debit',
    'virtual_cards',
    _card.id,
    _user_id,
    jsonb_build_object('balance_usd', _card.balance_usd),
    jsonb_build_object(
      'balance_usd', _new_balance,
      'fee_usd', _fee,
      'transaction_id', _transaction_id,
      'card_transaction_id', _card_transaction_id,
      'funding_request_id', _funding.id
    ),
    'One-time 10% fee on the specified $1,000 CTT card funding'
  );

  RETURN jsonb_build_object(
    'ok', true,
    'already_applied', false,
    'amount_usd', _fee,
    'new_balance', _new_balance,
    'transaction_id', _transaction_id,
    'card_transaction_id', _card_transaction_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_debit_jeremy_ctt_card_fee() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_debit_jeremy_ctt_card_fee() TO authenticated;