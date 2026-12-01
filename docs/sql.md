-- ============================================================
-- TRUST LAB THAILAND — Price & Service Schema
-- Generated from Price_and_service.xlsx
-- Target: PostgreSQL
-- ============================================================

-- ------------------------------------------------------------
-- 1) brand_pricing
--    ราคาตรวจสอบสินค้า (Authentication) แยกตามหมวดหมู่ / แบรนด์
--    tier ใช้เฉพาะหมวด 'Watch' เท่านั้น (Masterpiece / Luxury / Premium)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS brand_pricing CASCADE;

CREATE TABLE brand_pricing (
    id              SERIAL PRIMARY KEY,
    category        VARCHAR(50)  NOT NULL,          -- Bag, Clothes, Shoes, Accessories, Watch
    tier            VARCHAR(50),                    -- Masterpiece / Luxury / Premium (Watch only), NULL otherwise
    brand           VARCHAR(100) NOT NULL,
    base_price      NUMERIC(10,2) NOT NULL,          -- ราคาปกติ (ไม่มีสมาชิก)
    price_5pct      NUMERIC(10,2) NOT NULL,          -- ราคาหลังส่วนลด 5% (Customer Membership Silver)
    price_15pct     NUMERIC(10,2) NOT NULL,          -- ราคาหลังส่วนลด 15% (Customer Membership Platinum/Gold)
    partner_price   NUMERIC(10,2) NOT NULL,          -- ราคา Partner Member
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_brand_pricing_category
        CHECK (category IN ('Bag','Clothes','Shoes','Accessories','Watch')),
    CONSTRAINT chk_brand_pricing_tier
        CHECK (tier IS NULL OR tier IN ('Masterpiece','Luxury','Premium')),
    CONSTRAINT chk_brand_pricing_tier_watch_only
        CHECK ((category = 'Watch' AND tier IS NOT NULL) OR (category <> 'Watch' AND tier IS NULL)),
    CONSTRAINT uq_brand_pricing_category_tier_brand UNIQUE (category, tier, brand)
);

CREATE INDEX idx_brand_pricing_category ON brand_pricing(category);
CREATE INDEX idx_brand_pricing_brand ON brand_pricing(brand);


-- ------------------------------------------------------------
-- 2) membership_levels
--    ระดับสมาชิก และสิทธิประโยชน์
-- ------------------------------------------------------------
DROP TABLE IF EXISTS membership_levels CASCADE;

CREATE TABLE membership_levels (
    id                      SERIAL PRIMARY KEY,
    level_name              VARCHAR(50) NOT NULL UNIQUE,   -- Silver, Platinum, Gold, Partner
    level_type              VARCHAR(30) NOT NULL,          -- Customer Membership / Partner Membership
    entry_requirement       TEXT NOT NULL,                 -- เงื่อนไขการได้สิทธิ์ (เช่น ซื้อเครดิตตรวจ 3,000 THB)
    discount_pct            NUMERIC(5,2),                  -- % ส่วนลดค่าบริการ (NULL = ไม่มีส่วนลด % ตรง ๆ, ใช้ partner rate แทน)
    certificate_price       NUMERIC(10,2) NOT NULL,        -- ราคา Certificate Service ต่อชิ้น (THB)
    general_benefits        TEXT,                          -- สิทธิพิเศษทั่วไป (โปรโมชั่น/ส่วนลดเดือนเกิด ฯลฯ)
    priority_service        TEXT,                          -- สิทธิ์ priority / fast track
    validity_period         VARCHAR(50)                    -- อายุสิทธิ์สมาชิก (เช่น 1 ปี)
);

INSERT INTO membership_levels
    (level_name, level_type, entry_requirement, discount_pct, certificate_price, general_benefits, priority_service, validity_period)
VALUES
    ('Silver',   'Customer Membership',
        'Free Membership',
        NULL, 2000.00,
        'รับโปรโมชั่นสะสมแต้มและสิทธิพิเศษสำหรับสมาชิก เช่น ส่วนลดเดือนเกิด, ส่วนลดตามเทศกาล; สิทธิ์เข้าถึงโปรโมชั่นช่วงพิเศษ',
        NULL, NULL),
    ('Platinum', 'Customer Membership',
        'ซื้อเครดิตตรวจ 3,000 THB',
        5.00, 1500.00,
        'รับโปรโมชั่นและสิทธิพิเศษสำหรับสมาชิก',
        'Priority Service สำหรับสมาชิก', '1 ปี'),
    ('Gold',     'Customer Membership',
        'ซื้อเครดิตตรวจ 6,000 THB',
        15.00, 1200.00,
        'รับโปรโมชั่นและสิทธิพิเศษสำหรับสมาชิก',
        'Priority Queue และ Fast Track Service', '1 ปี'),
    ('Partner',  'Partner Membership',
        'ซื้อเครดิตตรวจ 20,000 THB',
        NULL, 1000.00,
        'โปรโมชั่นและสิทธิพิเศษสำหรับร้านค้า (ใช้ Partner Rate)',
        'สิทธิ์เข้าร่วม Partner Program', '1 ปี');


-- ------------------------------------------------------------
-- 3) service_types
--    ประเภทบริการหลักของ TRUST LAB THAILAND
-- ------------------------------------------------------------
DROP TABLE IF EXISTS service_types CASCADE;

CREATE TABLE service_types (
    id              SERIAL PRIMARY KEY,
    service_name    VARCHAR(100) NOT NULL UNIQUE,
    service_name_th VARCHAR(100),
    description     TEXT NOT NULL,
    price_note      TEXT NOT NULL      -- ราคาอ้างอิงเป็นแบบข้อความ เนื่องจากขึ้นกับ brand_pricing / membership_levels
);

INSERT INTO service_types (service_name, service_name_th, description, price_note) VALUES
    ('Authentication Only', 'ตรวจสอบสินค้า',
        '- ตรวจสอบความแท้ของสินค้าโดยผู้เชี่ยวชาญ\n- รองรับการนำสินค้ามาตรวจที่สาขา เพื่อความแม่นยำ (เฉพาะแบรนด์/ประเภทที่รองรับ)\n- ไม่รวมใบรับรอง (Certificate)',
        'ราคาจะแตกต่างกันตามประเภทสินค้า แบรนด์ และระดับสมาชิก (อ้างอิง brand_pricing + membership_levels)'),
    ('Authentication + Certificate', 'ตรวจสอบพร้อมออกใบรับรอง',
        '- ตรวจสอบความแท้ของสินค้าโดยผู้เชี่ยวชาญ\n- ออก TRUST LAB Certificate พร้อม QR Verification และ Certificate ID\n- บันทึกผลการตรวจสอบในระบบ',
        'ค่าตรวจสอบ + ค่า Certificate เริ่มต้น 2,000 บาท ราคาขึ้นอยู่กับระดับสมาชิก (อ้างอิง membership_levels.certificate_price)'),
    ('Certificate Add-on', 'เพิ่มใบรับรอง',
        '- สำหรับสินค้าที่เคยผ่านการตรวจสอบกับ TRUST LAB แบบ Authentication Only\n- ขอออก Certificate ภายหลังได้ ภายใน 30 วัน นับจากวันที่ตรวจสอบ\n- หากเกิน 30 วัน ต้องนำสินค้ามาตรวจสอบใหม่',
        'ค่า Certificate เริ่มต้น 2,000 บาท ราคาขึ้นอยู่กับระดับสมาชิก (อ้างอิง membership_levels.certificate_price)'),
    ('Credit Top-up', 'เติมเครดิตสมาชิก',
        '- เติมเครดิตเข้าสู่บัญชีสมาชิกเพื่อใช้ชำระค่าบริการของ TRUST LAB\n- เครดิตสามารถใช้เป็นส่วนลดค่าตรวจสอบและค่า Certificate ตามสิทธิ์ของแต่ละระดับสมาชิก\n- เหมาะสำหรับลูกค้าประจำ ร้านค้า และพาร์ทเนอร์ที่ใช้บริการต่อเนื่อง',
        'เติมเครดิตเท่าไหร่ก็ได้ แต่ถ้าเติมครบยอดตามที่กำหนดจะได้เครดิตเพิ่ม (อ้างอิง credit_topup_tiers)');


-- ------------------------------------------------------------
-- 4) credit_topup_tiers
--    โปรโมชั่นเติมเครดิต (ยิ่งเติมมาก ยิ่งได้เครดิตฟรีเพิ่ม)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS credit_topup_tiers CASCADE;

CREATE TABLE credit_topup_tiers (
    id              SERIAL PRIMARY KEY,
    topup_amount    NUMERIC(10,2) NOT NULL UNIQUE,   -- ยอดเติม (THB)
    free_credit     NUMERIC(10,2) NOT NULL,          -- เครดิตฟรีที่ได้รับ (THB)
    total_credit    NUMERIC(10,2) NOT NULL           -- เครดิตรวมที่ได้ (THB)
);

INSERT INTO credit_topup_tiers (topup_amount, free_credit, total_credit) VALUES
    (4000.00,  500.00,  4500.00),
    (6000.00,  1000.00, 7000.00),
    (10000.00, 2000.00, 12000.00);


-- ------------------------------------------------------------
-- 5) brand_pricing data (96 rows)
-- ------------------------------------------------------------
INSERT INTO brand_pricing (category, tier, brand, base_price, price_5pct, price_15pct, partner_price) VALUES
    ('Bag', NULL, 'Hermes', 1700, 1615, 1445, 1250),
    ('Bag', NULL, 'chanel', 1500, 1425, 1275, 1150),
    ('Bag', NULL, 'Delvaux', 1300, 1235, 1105, 950),
    ('Bag', NULL, 'dior', 1300, 1235, 1105, 950),
    ('Bag', NULL, 'miumiu', 1300, 1235, 1105, 950),
    ('Bag', NULL, 'celine', 1300, 1235, 1105, 950),
    ('Bag', NULL, 'loewe', 1300, 1235, 1105, 950),
    ('Bag', NULL, 'Goyard', 1300, 1235, 1105, 950),
    ('Bag', NULL, 'bvlgari', 1300, 1235, 1105, 950),
    ('Bag', NULL, 'gucci', 1200, 1140, 1020, 850),
    ('Bag', NULL, 'prada', 1200, 1140, 1020, 850),
    ('Bag', NULL, 'fendi', 1200, 1140, 1020, 850),
    ('Bag', NULL, 'balenciaga', 1200, 1140, 1020, 850),
    ('Bag', NULL, 'ysl', 1200, 1140, 1020, 850),
    ('Bag', NULL, 'Bottega', 1200, 1140, 1020, 850),
    ('Bag', NULL, 'lv', 1000, 950, 850, 650),
    ('Bag', NULL, 'Chloe', 1000, 950, 850, 650),
    ('Bag', NULL, 'Mcm', 1000, 950, 850, 650),
    ('Bag', NULL, 'Burberry', 1000, 950, 850, 650),
    ('Bag', NULL, 'Moynat', 1000, 950, 850, 650),
    ('Clothes', NULL, 'Lv', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Gucci', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Burberry', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Balenciaga', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Loewe', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Hermes', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Chanel', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Dior', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Prada', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Miumiu', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Fendi', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Celne', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Ysl', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Maxmara', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Canada goose', 1300, 1235, 1105, 850),
    ('Clothes', NULL, 'Moncler', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Lv', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Gucci', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Burberry', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Balenciaga', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Loewe', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Hermes', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Chanel', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Dior', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Prada', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Miumiu', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Fendi', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Celne', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Ysl', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Maxmara', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Canada goose', 1300, 1235, 1105, 850),
    ('Shoes', NULL, 'Moncler', 1300, 1235, 1105, 850),
    ('Accessories', NULL, 'Harry Winston', 2500, 2375, 2125, 2000),
    ('Accessories', NULL, 'Graff', 2500, 2375, 2125, 2000),
    ('Accessories', NULL, 'Buccellati', 2500, 2375, 2125, 2000),
    ('Accessories', NULL, 'Chaumet', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Van Cleef & Arpels', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Boucheron', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Piaget', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Qeelin', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Cartier', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Bvlgari', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Chopard', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Tiffany & Co.', 2000, 1900, 1700, 1500),
    ('Accessories', NULL, 'Chanel', 1500, 1425, 1275, 1100),
    ('Accessories', NULL, 'Hermès', 1500, 1425, 1275, 1100),
    ('Accessories', NULL, 'Dior', 1500, 1425, 1275, 1100),
    ('Accessories', NULL, 'Louis Vuitton', 1500, 1425, 1275, 1100),
    ('Accessories', NULL, 'Gucci', 1500, 1425, 1275, 1100),
    ('Watch', 'Masterpiece', 'Patek Philippe Genève', 3000, 2850, 2550, 2500),
    ('Watch', 'Masterpiece', 'A. Lange & Söhne', 3000, 2850, 2550, 2500),
    ('Watch', 'Masterpiece', 'Vacheron Constantin', 3000, 2850, 2550, 2500),
    ('Watch', 'Masterpiece', 'Roger Dubuis', 3000, 2850, 2550, 2500),
    ('Watch', 'Masterpiece', 'Audemars Piguet', 3000, 2850, 2550, 2500),
    ('Watch', 'Masterpiece', 'Richard Mille', 3000, 2850, 2550, 2500),
    ('Watch', 'Luxury', 'Blancpain', 2000, 1900, 1700, 1500),
    ('Watch', 'Luxury', 'Breguet', 2000, 1900, 1700, 1500),
    ('Watch', 'Luxury', 'Rolex', 2000, 1900, 1700, 1500),
    ('Watch', 'Luxury', 'Jaeger-LeCoultre', 2000, 1900, 1700, 1500),
    ('Watch', 'Luxury', 'Girard-Perregaux', 2000, 1900, 1700, 1500),
    ('Watch', 'Luxury', 'Van Cleef & Arpels', 2000, 1900, 1700, 1500),
    ('Watch', 'Luxury', 'Piaget', 2000, 1900, 1700, 1500),
    ('Watch', 'Luxury', 'Glashütte Original', 2000, 1900, 1700, 1500),
    ('Watch', 'Premium', 'Cartier', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Omega', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'IWC Schaffhausen', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Breitling', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Hublot', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Panerai', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Zenith', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Chopard', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Franck Muller', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Longines', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Tudor', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Chanel', 1500, 1425, 1275, 1200),
    ('Watch', 'Premium', 'Hermès', 1500, 1425, 1275, 1200);