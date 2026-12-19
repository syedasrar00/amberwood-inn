-- Retain notification delivery history without keeping a deleted contact record.
alter table notification_logs drop constraint notification_logs_contact_id_fkey,
 add constraint notification_logs_contact_id_fkey foreign key(contact_id)
 references contact_enquiries(id) on delete set null;

grant delete on contact_enquiries to authenticated;
create policy admin_delete_resolved on contact_enquiries for delete to authenticated
 using (hotel_role()='admin' and resolved);
create trigger hotel_audit after delete on contact_enquiries
 for each row execute function audit_hotel_change();
