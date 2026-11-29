CREATE DATABASE IF NOT EXISTS `auth_db`;
CREATE DATABASE IF NOT EXISTS `auction_db`;
CREATE DATABASE IF NOT EXISTS `bidding_db`;
CREATE DATABASE IF NOT EXISTS `payment_db`;

-- Dedicated service users with least privilege schema ownership.
-- IMPORTANT: Change these development placeholder passwords before first database volume initialization in production.
CREATE USER IF NOT EXISTS 'auth_user'@'%' IDENTIFIED BY 'CHANGE_ME_AUTH_DB_PASS';
GRANT ALL PRIVILEGES ON `auth_db`.* TO 'auth_user'@'%';

CREATE USER IF NOT EXISTS 'auction_user'@'%' IDENTIFIED BY 'CHANGE_ME_AUCTION_DB_PASS';
GRANT ALL PRIVILEGES ON `auction_db`.* TO 'auction_user'@'%';

CREATE USER IF NOT EXISTS 'bidding_user'@'%' IDENTIFIED BY 'CHANGE_ME_BIDDING_DB_PASS';
GRANT ALL PRIVILEGES ON `bidding_db`.* TO 'bidding_user'@'%';

CREATE USER IF NOT EXISTS 'payment_user'@'%' IDENTIFIED BY 'CHANGE_ME_PAYMENT_DB_PASS';
GRANT ALL PRIVILEGES ON `payment_db`.* TO 'payment_user'@'%';

FLUSH PRIVILEGES;
