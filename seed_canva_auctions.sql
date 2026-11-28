TRUNCATE TABLE auction_db.auctions;
TRUNCATE TABLE bidding_db.auction_bid_states;
TRUNCATE TABLE bidding_db.bids;

-- 1. Midnight Chronograph
INSERT INTO auction_db.auctions 
(id, title, description, category, starting_price, current_price, minimum_increment, reserve_price, seller_id, status, start_time, end_time, created_at, updated_at, image_url, version)
VALUES 
(1, 'Midnight Chronograph', 'Handcrafted Swiss automatic chronograph with matte black dial, anti-reflective sapphire crystal casing, 42mm titanium case, and genuine black alligator leather strap.', 'Watches', 12000.00, 12850.00, 250.00, 12000.00, 2, 'ACTIVE', NOW(), DATE_ADD(NOW(), INTERVAL 7 HOUR), NOW(), NOW(), 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1200&q=80', 1);

INSERT INTO bidding_db.auction_bid_states 
(auction_id, current_highest_bid, min_bid_increment, reserve_price, seller_id, total_bids_count, winning_bidder_id, updated_at, version)
VALUES 
(1, 12850.00, 250.00, 12000.00, 2, 4, 1, NOW(), 1);

INSERT INTO bidding_db.bids (auction_id, bidder_id, amount, status, accepted_at, created_at) VALUES
(1, 1, 12850.00, 'ACCEPTED', NOW(), NOW());

-- 2. The Grand Touring Collection
INSERT INTO auction_db.auctions 
(id, title, description, category, starting_price, current_price, minimum_increment, reserve_price, seller_id, status, start_time, end_time, created_at, updated_at, image_url, version)
VALUES 
(2, 'The Grand Touring Collection', 'V12 Twin-Turbocharged Grand Tourer with bespoke carbon fiber aerodynamic bodywork, ceramic matrix brakes, and hand-stitched Connolly leather cabin.', 'Automotive', 175000.00, 184000.00, 2500.00, 175000.00, 2, 'ACTIVE', NOW(), DATE_ADD(NOW(), INTERVAL 28 HOUR), NOW(), NOW(), 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80', 1);

INSERT INTO bidding_db.auction_bid_states 
(auction_id, current_highest_bid, min_bid_increment, reserve_price, seller_id, total_bids_count, winning_bidder_id, updated_at, version)
VALUES 
(2, 184000.00, 2500.00, 175000.00, 2, 7, 1, NOW(), 1);

INSERT INTO bidding_db.bids (auction_id, bidder_id, amount, status, accepted_at, created_at) VALUES
(2, 1, 184000.00, 'ACCEPTED', NOW(), NOW());

-- 3. Modernist Lounge Pair
INSERT INTO auction_db.auctions 
(id, title, description, category, starting_price, current_price, minimum_increment, reserve_price, seller_id, status, start_time, end_time, created_at, updated_at, image_url, version)
VALUES 
(3, 'Modernist Lounge Pair', 'Original 1968 edition bentwood and saddle leather architectural lounge chairs with matching brass-accented ottoman. Museum-quality conservation.', 'Design', 3800.00, 4200.00, 100.00, 3800.00, 2, 'ACTIVE', NOW(), DATE_ADD(NOW(), INTERVAL 54 HOUR), NOW(), NOW(), 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80', 1);

INSERT INTO bidding_db.auction_bid_states 
(auction_id, current_highest_bid, min_bid_increment, reserve_price, seller_id, total_bids_count, winning_bidder_id, updated_at, version)
VALUES 
(3, 4200.00, 100.00, 3800.00, 2, 3, 1, NOW(), 1);

INSERT INTO bidding_db.bids (auction_id, bidder_id, amount, status, accepted_at, created_at) VALUES
(3, 1, 4200.00, 'ACCEPTED', NOW(), NOW());

-- 4. Heritage Gold Chronograph
INSERT INTO auction_db.auctions 
(id, title, description, category, starting_price, current_price, minimum_increment, reserve_price, seller_id, status, start_time, end_time, created_at, updated_at, image_url, version)
VALUES 
(4, 'Heritage Gold Chronograph', '18K Rose Gold perpetual calendar split-seconds chronograph with exhibition caseback, hand-engraved rotor, and guilloché silvered dial.', 'Watches', 20000.00, 21300.00, 500.00, 20000.00, 2, 'ACTIVE', NOW(), DATE_ADD(NOW(), INTERVAL 18 HOUR), NOW(), NOW(), 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=80', 1);

INSERT INTO bidding_db.auction_bid_states 
(auction_id, current_highest_bid, min_bid_increment, reserve_price, seller_id, total_bids_count, winning_bidder_id, updated_at, version)
VALUES 
(4, 21300.00, 500.00, 20000.00, 2, 5, 1, NOW(), 1);

INSERT INTO bidding_db.bids (auction_id, bidder_id, amount, status, accepted_at, created_at) VALUES
(4, 1, 21300.00, 'ACCEPTED', NOW(), NOW());

-- 5. Reference Audio Edition
INSERT INTO auction_db.auctions 
(id, title, description, category, starting_price, current_price, minimum_increment, reserve_price, seller_id, status, start_time, end_time, created_at, updated_at, image_url, version)
VALUES 
(5, 'Reference Audio Edition', 'Open-back planar magnetic audiophile reference headphones precision-milled from aircraft-grade solid aluminum with beryllium diaphragm drivers.', 'Electronics', 1600.00, 1850.00, 50.00, 1600.00, 2, 'ACTIVE', NOW(), DATE_ADD(NOW(), INTERVAL 13 HOUR), NOW(), NOW(), 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80', 1);

INSERT INTO bidding_db.auction_bid_states 
(auction_id, current_highest_bid, min_bid_increment, reserve_price, seller_id, total_bids_count, winning_bidder_id, updated_at, version)
VALUES 
(5, 1850.00, 50.00, 1600.00, 2, 4, 1, NOW(), 1);

INSERT INTO bidding_db.bids (auction_id, bidder_id, amount, status, accepted_at, created_at) VALUES
(5, 1, 1850.00, 'ACCEPTED', NOW(), NOW());

-- 6. Untitled in Blue & Ochre
INSERT INTO auction_db.auctions 
(id, title, description, category, starting_price, current_price, minimum_increment, reserve_price, seller_id, status, start_time, end_time, created_at, updated_at, image_url, version)
VALUES 
(6, 'Untitled in Blue & Ochre', 'Large-format abstract oil and mixed media on Belgian linen, signed and dated by the artist with provenance gallery certificate of authenticity.', 'Art & Collectibles', 8500.00, 9700.00, 200.00, 8500.00, 2, 'ACTIVE', NOW(), DATE_ADD(NOW(), INTERVAL 4 HOUR), NOW(), NOW(), 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80', 1);

INSERT INTO bidding_db.auction_bid_states 
(auction_id, current_highest_bid, min_bid_increment, reserve_price, seller_id, total_bids_count, winning_bidder_id, updated_at, version)
VALUES 
(6, 9700.00, 200.00, 8500.00, 2, 6, 1, NOW(), 1);

INSERT INTO bidding_db.bids (auction_id, bidder_id, amount, status, accepted_at, created_at) VALUES
(6, 1, 9700.00, 'ACCEPTED', NOW(), NOW());
