do $$
declare
  function_definition text;
  outdated_message constant text := 'Pay the ₹99 certificate fee for your current domain first';
  corrected_message constant text := 'Pay the ₹199 certificate fee (or ₹99 with a valid coupon) for your current domain first';
begin
  select pg_get_functiondef('public.advance_student_to_next_domain(uuid)'::regprocedure)
    into function_definition;

  if position(outdated_message in function_definition) > 0 then
    function_definition := replace(function_definition, outdated_message, corrected_message);
  elsif position(corrected_message in function_definition) = 0 then
    raise exception 'Could not find the certificate fee message in advance_student_to_next_domain';
  end if;

  execute function_definition;
end
$$;
