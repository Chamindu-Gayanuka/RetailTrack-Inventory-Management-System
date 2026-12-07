-- Seed data for local/demo environments (4 demo users, categories + 31 products).
-- Safe to re-run: existing rows are updated with these development credentials.
-- The generated .env seed workflow applies the configured ADMIN_* values after this demo data.
-- All accounts below use the development password: password.
-- This file is for development/testing only; never use these credentials in production.

insert into users (full_name, email, phone, password_hash, role, email_verified, is_active)
values ('Chamindu Gayanuka', 'chamindu@local.dev', null,
        '$2a$10$vx6htugaV4KRG2ucXc8iHOo/Ch4FRfM7aa6Tpc79j9ecPo9U6APsu', 'ADMIN', true, true),
       ('Chathuranga Sampath', 'chathuranga@local.dev', null,
        '$2a$10$vx6htugaV4KRG2ucXc8iHOo/Ch4FRfM7aa6Tpc79j9ecPo9U6APsu', 'INVENTORY_STAFF', true, true),
       ('Dilwan Thennakon', 'dilwan@local.dev', null,
        '$2a$10$vx6htugaV4KRG2ucXc8iHOo/Ch4FRfM7aa6Tpc79j9ecPo9U6APsu', 'CASHIER', true, true),
       ('Sandun Madushan', 'sandun@local.dev', null,
        '$2a$10$vx6htugaV4KRG2ucXc8iHOo/Ch4FRfM7aa6Tpc79j9ecPo9U6APsu', 'CASHIER', true, true)
on conflict (email) do update set full_name            = excluded.full_name,
                                  phone                = excluded.phone,
                                  password_hash        = excluded.password_hash,
                                  role                 = excluded.role,
                                  email_verified       = excluded.email_verified,
                                  is_active            = excluded.is_active,
                                  must_change_password = false;

insert into categories (name, description, color)
values ('Plastic Items', 'Buckets, chairs, storage and everyday plastic goods.', '#6574e8'),
       ('School Supplies', 'Books, stationery and learning essentials.', '#2f9d8f'),
       ('Household Essentials', 'Daily household and cleaning products.', '#e5a43a'),
       ('Paper & Packaging', 'Paper bundles, wrapping and packing supplies.', '#de6c75')
on conflict (lower(name)) do nothing;

insert into products (sku, name, category_id, selling_price, cost_price, current_stock, minimum_stock, image_url)
select v.sku,
       v.name,
       c.id,
       v.price,
       v.cost,
       v.stock,
       v.min_stock,
       v.image
from (values ('PL-001', 'Plastic Bucket 10L', 'Plastic Items', 450, 285, 45, 10, '/products/plastic-bucket.webp'),
             ('PL-002', 'Plastic Chair (Standard)', 'Plastic Items', 1250, 790, 7, 12, '/products/plastic-chair.webp'),
             ('PL-003', 'Plastic Lunch Box', 'Plastic Items', 380, 220, 62, 15, '/products/plastic-lunch-box.webp'),
             ('PL-004', 'Water Jug 2L', 'Plastic Items', 550, 340, 0, 8, '/products/water-jug.webp'),
             ('PL-005', 'Storage Container 5L', 'Plastic Items', 890, 560, 24, 10, '/products/storage-container.webp'),
             ('PL-006', 'Plastic Basin 12L', 'Plastic Items', 420, 255, 31, 10, '/products/plastic-basin.webp'),
             ('PL-007', 'Dish Rack', 'Plastic Items', 1450, 940, 18, 5, '/products/dish-rack.webp'),
             ('PL-008', 'Plastic Waste Bin', 'Plastic Items', 780, 490, 9, 10, '/products/plastic-waste-bin.webp'),
             ('ST-001', 'A4 Drawing Book', 'School Supplies', 240, 145, 0, 10, '/products/a4-drawing-book.webp'),
             ('ST-002', 'Pencil Box (Packet of 12)', 'School Supplies', 1680, 1120, 4, 5,
              '/products/pencil-box-pack.webp'),
             ('ST-003', 'Blue Ballpoint Pen', 'School Supplies', 60, 32, 12, 15, '/products/blue-ballpoint-pen.webp'),
             ('PP-001', 'A4 Paper Bundle 80GSM', 'Paper & Packaging', 1450, 1080, 8, 50, '/products/a4-paper.webp'),
             ('ST-004', 'School Books 200Pgs', 'School Supplies', 320, 205, 14, 40, '/products/school-books.webp'),
             ('ST-005', 'Bristol Board - White', 'School Supplies', 95, 54, 19, 45,
              '/products/bristol-board-white.webp'),
             ('ST-006', 'Colour Pencils (12 Pack)', 'School Supplies', 650, 410, 36, 12,
              '/products/colour-pencils.webp'),
             ('ST-007', 'Geometry Box', 'School Supplies', 780, 510, 22, 8, '/products/geometry-box.webp'),
             ('ST-008', 'Glue Stick 20g', 'School Supplies', 180, 105, 54, 20, '/products/glue-stick.webp'),
             ('ST-009', 'Exercise Book 80 Pages', 'School Supplies', 140, 82, 86, 30, '/products/exercise-book.webp'),
             ('ST-010', 'Safety Scissors', 'School Supplies', 350, 205, 17, 8, '/products/safety-scissors.webp'),
             ('HH-001', '1L Water Bottle', 'Household Essentials', 120, 68, 11, 30, '/products/water-bottle-1l.webp'),
             ('PP-002', 'Brown Paper Bundles', 'Paper & Packaging', 550, 355, 5, 25,
              '/products/brown-paper-bundles.webp'),
             ('HH-002', 'Hand Wash 500ml', 'Household Essentials', 620, 390, 28, 12, '/products/hand-wash.webp'),
             ('HH-003', 'Floor Mop', 'Household Essentials', 1150, 760, 16, 6, '/products/floor-mop.webp'),
             ('HH-004', 'Kitchen Towel Roll', 'Household Essentials', 290, 175, 42, 15,
              '/products/kitchen-towel-roll.webp'),
             ('PP-003', 'Gift Wrapper Roll', 'Paper & Packaging', 380, 225, 27, 10, '/products/gift-wrapper-roll.webp'),
             ('PP-004', 'Packing Tape', 'Paper & Packaging', 310, 185, 33, 12, '/products/packing-tape.webp'),
             ('ST-011', 'Whiteboard Marker', 'School Supplies', 220, 130, 6, 10, '/products/whiteboard-marker.webp'),
             ('ST-012', 'Plastic File Holder', 'School Supplies', 890, 560, 20, 8,
              '/products/plastic-file-holder.webp'),
             ('HH-005', 'Steel Flask 750ml', 'Household Essentials', 1890, 1270, 13, 5, '/products/steel-flask.webp'),
             ('HH-006', 'Insulated Lunch Bag', 'Household Essentials', 1350, 880, 0, 6,
              '/products/insulated-lunch-bag.webp'),
             ('PL-009', 'Disposable Cups (50 Pack)', 'Plastic Items', 420, 260, 38, 12,
              '/products/disposable-cups.webp')) as v(sku, name, category_name, price, cost, stock, min_stock, image)
         join categories c on lower(c.name) = lower(v.category_name)
on conflict (sku) do nothing;

-- -----------------------------------------------------------------------------
-- Complete demo business data: sales, returns, stock history, purchase orders,
-- and store settings. This section is idempotent and is for development only.
-- -----------------------------------------------------------------------------
do
$$
    declare
        v_admin      uuid;
        v_inventory  uuid;
        v_dilwan     uuid;
        v_sandun     uuid;
        v_pen        uuid;
        v_book       uuid;
        v_mop        uuid;
        v_jug        uuid;
        v_sale_one   uuid;
        v_sale_two   uuid;
        v_sale_three uuid;
        v_return_one uuid;
        v_now        timestamptz := now();
    begin
        select id into v_admin from public.users where email = 'chamindu@local.dev';
        select id into v_inventory from public.users where email = 'chathuranga@local.dev';
        select id into v_dilwan from public.users where email = 'dilwan@local.dev';
        select id into v_sandun from public.users where email = 'sandun@local.dev';
        select id into v_pen from public.products where sku = 'ST-003';
        select id into v_book from public.products where sku = 'ST-001';
        select id into v_mop from public.products where sku = 'HH-003';
        select id into v_jug from public.products where sku = 'PL-004';

        if v_admin is null or v_inventory is null or v_dilwan is null or v_sandun is null then
            raise exception 'Seed users are missing. Run the user section of seed.sql first.';
        end if;
        if v_pen is null or v_book is null or v_mop is null or v_jug is null then
            raise exception 'Seed products are missing. Run the catalogue section of seed.sql first.';
        end if;

        -- Keep the final stock values aligned with the demo movement history below.
        update products set current_stock = 13 where id = v_pen;
        update products set current_stock = 0 where id = v_book;
        update products set current_stock = 16 where id = v_mop;
        update products set current_stock = 0 where id = v_jug;

        insert into store_settings (id, store_name, location, address, phone, email, currency)
        values (1, 'Ape Kade', 'Padiyathalawa', 'Main Street, Padiyathalawa, Sri Lanka', '+94 55 224 6800',
                'hello@apekade.lk', 'Sri Lankan Rupee (LKR)')
        on conflict (id) do update set store_name = excluded.store_name,
                                       location   = excluded.location,
                                       address    = excluded.address,
                                       phone      = excluded.phone,
                                       email      = excluded.email,
                                       currency   = excluded.currency;

        insert into sales (sale_number, customer_name, payment_method, status, total_amount, item_count, processed_by,
                           completed_at, created_at)
        values ('DEMO-SALE-001', 'Nimal Perera', 'CASH', 'COMPLETED', 120, 2, v_dilwan, v_now - interval '6 days',
                v_now - interval '6 days')
        on conflict (sale_number) do nothing;
        select id into v_sale_one from sales where sale_number = 'DEMO-SALE-001';

        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_sale_one,
               id,
               name,
               sku,
               2,
               selling_price,
               cost_price,
               selling_price * 2
        from products
        where id = v_pen
        on conflict (sale_id, product_id) do nothing;

        insert into sales (sale_number, customer_name, payment_method, status, total_amount, item_count, processed_by,
                           completed_at, created_at)
        values ('DEMO-SALE-002', 'Walk-in Customer', 'CARD', 'COMPLETED', 240, 1, v_sandun, v_now - interval '3 days',
                v_now - interval '3 days')
        on conflict (sale_number) do nothing;
        select id into v_sale_two from sales where sale_number = 'DEMO-SALE-002';

        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_sale_two,
               id,
               name,
               sku,
               1,
               selling_price,
               cost_price,
               selling_price
        from products
        where id = v_book
        on conflict (sale_id, product_id) do nothing;

        insert into sales (sale_number, customer_name, payment_method, status, total_amount, item_count, processed_by,
                           created_at)
        values ('DEMO-SALE-003', 'Ape Kade Regular Customer', 'CASH', 'PENDING', 2300, 2, v_dilwan,
                v_now - interval '1 day')
        on conflict (sale_number) do nothing;
        select id into v_sale_three from sales where sale_number = 'DEMO-SALE-003';

        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_sale_three,
               id,
               name,
               sku,
               2,
               selling_price,
               cost_price,
               selling_price * 2
        from products
        where id = v_mop
        on conflict (sale_id, product_id) do nothing;

        insert into returns (return_number, sale_id, reason, total_amount, processed_by, created_at)
        values ('DEMO-RET-001', v_sale_one, 'Customer returned one item', 60, v_dilwan, v_now - interval '2 days')
        on conflict (return_number) do nothing;
        select id into v_return_one from returns where return_number = 'DEMO-RET-001';

        insert into return_items (return_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_return_one,
               id,
               name,
               sku,
               1,
               selling_price,
               cost_price,
               selling_price
        from products
        where id = v_pen
        on conflict (return_id, product_id) do nothing;

        update sales
        set refunded_total = 60,
            return_status  = 'PARTIALLY_RETURNED'
        where id = v_sale_one;

        -- These movements describe the seeded final stock values and are inserted once.
        insert into inventory_transactions (product_id, transaction_type, quantity_change, previous_quantity,
                                            new_quantity, reason, note, performed_by, related_sale_id, created_at)
        select v_pen,
               'SALE_DEDUCTION',
               -2,
               14,
               12,
               'Completed demo sale',
               'DEMO-SALE-001',
               v_dilwan,
               v_sale_one,
               v_now - interval '6 days'
        where not exists (select 1 from inventory_transactions where note = 'DEMO-SALE-001' and product_id = v_pen);

        insert into inventory_transactions (product_id, transaction_type, quantity_change, previous_quantity,
                                            new_quantity, reason, note, performed_by, related_sale_id, created_at)
        select v_book,
               'SALE_DEDUCTION',
               -1,
               1,
               0,
               'Completed demo sale',
               'DEMO-SALE-002',
               v_sandun,
               v_sale_two,
               v_now - interval '3 days'
        where not exists (select 1 from inventory_transactions where note = 'DEMO-SALE-002' and product_id = v_book);

        insert into inventory_transactions (product_id, transaction_type, quantity_change, previous_quantity,
                                            new_quantity, reason, note, performed_by, related_return_id, created_at)
        select v_pen,
               'RETURN',
               1,
               12,
               13,
               'Customer return',
               'DEMO-RET-001 - returned item',
               v_dilwan,
               v_return_one,
               v_now - interval '2 days'
        where not exists (select 1
                          from inventory_transactions
                          where note = 'DEMO-RET-001 - returned item'
                            and product_id = v_pen);

        insert into inventory_transactions (product_id, transaction_type, quantity_change, previous_quantity,
                                            new_quantity, reason, note, performed_by, created_at)
        select v_mop,
               'STOCK_ADDED',
               10,
               6,
               16,
               'Supplier delivery',
               'DEMO-RESTOCK-001',
               v_inventory,
               v_now - interval '5 days'
        where not exists (select 1 from inventory_transactions where note = 'DEMO-RESTOCK-001' and product_id = v_mop);

        insert into inventory_transactions (product_id, transaction_type, quantity_change, previous_quantity,
                                            new_quantity, reason, note, performed_by, created_at)
        select v_jug,
               'ADJUSTMENT',
               -2,
               2,
               0,
               'Damaged stock correction',
               'DEMO-ADJUSTMENT-001',
               v_inventory,
               v_now - interval '4 days'
        where not exists (select 1
                          from inventory_transactions
                          where note = 'DEMO-ADJUSTMENT-001'
                            and product_id = v_jug);

        insert into purchase_orders (po_number, product_id, supplier, quantity, unit_cost, stock_at_creation,
                                     minimum_at_creation, created_by, created_at)
        select 'DEMO-PO-001',
               v_jug,
               'Padiyathalawa Traders',
               20,
               cost_price,
               current_stock,
               minimum_stock,
               v_inventory,
               v_now - interval '2 days'
        from products
        where id = v_jug
        on conflict (po_number) do nothing;
    end
$$;

-- Additional completed sales spread across recent days so dashboard, weekly,
-- monthly, and yearly charts have visible data at small-business scale.
do
$$
    declare
        v_dilwan uuid;
        v_sandun uuid;
        v_admin  uuid;
        v_id     uuid;
        v_now    timestamptz := now();
    begin
        select id into v_dilwan from users where email = 'dilwan@local.dev';
        select id into v_sandun from public.users where email = 'sandun@local.dev';
        select id into v_admin from users where role = 'ADMIN' and is_active = true order by created_at limit 1;

        insert into sales (sale_number, customer_name, payment_method, status, total_amount, item_count, processed_by,
                           completed_at, created_at)
        values ('DEMO-SALE-004', 'Kumari Stores', 'CASH', 'COMPLETED', 900, 2, v_dilwan, v_now - interval '1 day',
                v_now - interval '1 day'),
               ('DEMO-SALE-005', 'Walk-in Customer', 'CARD', 'COMPLETED', 650, 1, v_sandun, v_now - interval '2 days',
                v_now - interval '2 days'),
               ('DEMO-SALE-006', 'Saman Grocery', 'CASH', 'COMPLETED', 1240, 2, v_dilwan, v_now - interval '3 days',
                v_now - interval '3 days'),
               ('DEMO-SALE-007', 'Walk-in Customer', 'OTHER', 'COMPLETED', 310, 1, v_sandun, v_now - interval '4 days',
                v_now - interval '4 days'),
               ('DEMO-SALE-008', 'Lanka Home Supplies', 'CARD', 'COMPLETED', 1450, 1, v_admin,
                v_now - interval '5 days', v_now - interval '5 days'),
               ('DEMO-SALE-009', 'Monthly Customer', 'CASH', 'COMPLETED', 3360, 2, v_dilwan, v_now - interval '12 days',
                v_now - interval '12 days')
        on conflict (sale_number) do nothing;

        select id into v_id from sales where sale_number = 'DEMO-SALE-004';
        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_id,
               id,
               name,
               sku,
               2,
               selling_price,
               cost_price,
               selling_price * 2
        from products
        where sku = 'PL-001'
        on conflict (sale_id, product_id) do nothing;

        select id into v_id from sales where sale_number = 'DEMO-SALE-005';
        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_id,
               id,
               name,
               sku,
               1,
               selling_price,
               cost_price,
               selling_price
        from products
        where sku = 'ST-006'
        on conflict (sale_id, product_id) do nothing;

        select id into v_id from sales where sale_number = 'DEMO-SALE-006';
        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_id,
               id,
               name,
               sku,
               2,
               selling_price,
               cost_price,
               selling_price * 2
        from products
        where sku = 'HH-002'
        on conflict (sale_id, product_id) do nothing;

        select id into v_id from sales where sale_number = 'DEMO-SALE-007';
        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_id,
               id,
               name,
               sku,
               1,
               selling_price,
               cost_price,
               selling_price
        from products
        where sku = 'PP-004'
        on conflict (sale_id, product_id) do nothing;

        select id into v_id from sales where sale_number = 'DEMO-SALE-008';
        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_id,
               id,
               name,
               sku,
               1,
               selling_price,
               cost_price,
               selling_price
        from products
        where sku = 'PL-007'
        on conflict (sale_id, product_id) do nothing;

        select id into v_id from sales where sale_number = 'DEMO-SALE-009';
        insert into sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, unit_cost, subtotal)
        select v_id,
               id,
               name,
               sku,
               2,
               selling_price,
               cost_price,
               selling_price * 2
        from products
        where sku = 'ST-002'
        on conflict (sale_id, product_id) do nothing;
    end
$$;