alter table public.portfolio_documents
  drop constraint if exists portfolio_documents_byte_size_check;
alter table public.portfolio_documents
  add constraint portfolio_documents_byte_size_check check (byte_size between 8 and 104857600);
