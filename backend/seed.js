const db = require('./db');
const bcrypt = require('bcrypt');

async function seed() {
  console.log('Seeding database...');

  // Clear existing data
  db.exec('DELETE FROM reviews');
  db.exec('DELETE FROM bookings');
  db.exec('DELETE FROM services');
  db.exec('DELETE FROM categories');
  db.exec('DELETE FROM operators');
  db.exec('DELETE FROM users');

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash('password123', saltRounds);

  // Users
  const insertUser = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
  const adminId = insertUser.run('Admin User', 'admin@fairtrip.com', passwordHash, 'admin').lastInsertRowid;
  const op1Id = insertUser.run('John Tours', 'john@tours.com', passwordHash, 'operator').lastInsertRowid;
  const op2Id = insertUser.run('Mary Transfers', 'mary@transfers.com', passwordHash, 'operator').lastInsertRowid;
  const op3Id = insertUser.run('Fast Boats Ltd', 'fast@boats.com', passwordHash, 'operator').lastInsertRowid;
  const touristId = insertUser.run('Bob Tourist', 'bob@example.com', passwordHash, 'tourist').lastInsertRowid;

  // Operators
  const insertOperator = db.prepare('INSERT INTO operators (user_id, business_name, description, location, phone) VALUES (?, ?, ?, ?, ?)');
  const op1 = insertOperator.run(op1Id, 'John\'s Island Tours', 'Best island tours in the Caribbean', 'St. Lucia', '+123456789').lastInsertRowid;
  const op2 = insertOperator.run(op2Id, 'Mary\'s VIP Transfers', 'Luxury airport transfers and private cars', 'Barbados', '+987654321').lastInsertRowid;
  const op3 = insertOperator.run(op3Id, 'Fast Boats & Fishing', 'Speed boat rentals and deep sea fishing', 'Antigua', '+1122334455').lastInsertRowid;

  // Categories
  const insertCategory = db.prepare('INSERT INTO categories (name, icon, type) VALUES (?, ?, ?)');
  const catTour = insertCategory.run('Island Tours', 'island-icon', 'tour').lastInsertRowid;
  const catTransfer = insertCategory.run('Airport Transfers', 'airport-icon', 'transfer').lastInsertRowid;
  const catFishing = insertCategory.run('Fishing Trips', 'fishing-icon', 'tour').lastInsertRowid;
  const catBoat = insertCategory.run('Boat Rentals', 'boat-icon', 'private_service').lastInsertRowid;

  // Services
  const insertService = db.prepare('INSERT INTO services (operator_id, category_id, type, name, description, price, duration_minutes, capacity, location, images, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  
  insertService.run(op1, catTour, 'tour', 'Sunset Catamaran Cruise', 'Enjoy a beautiful sunset on the water with drinks and snacks.', 75, 180, 20, 'St. Lucia', JSON.stringify(['/images/sunset-cruise.jpg']), 1);
  insertService.run(op1, catTour, 'tour', 'Pitons Hiking Adventure', 'Guided hike to the top of the famous Pitons.', 120, 360, 8, 'St. Lucia', JSON.stringify(['/images/hiking.jpg']), 1);
  
  insertService.run(op2, catTransfer, 'transfer', 'Luxury Airport Transfer', 'Private chauffeur service from UVF Airport.', 150, 60, 4, 'St. Lucia', JSON.stringify(['/images/luxury-car.jpg']), 0);
  insertService.run(op2, catTransfer, 'transfer', 'Standard Airport Shuttle', 'Comfortable van transfer for families.', 40, 60, 10, 'St. Lucia', JSON.stringify(['/images/shuttle.jpg']), 0);

  insertService.run(op3, catFishing, 'tour', 'Deep Sea Fishing Half Day', 'Catch some big fish in the open sea.', 450, 240, 6, 'Antigua', JSON.stringify(['/images/fishing1.jpg']), 1);
  insertService.run(op3, catBoat, 'private_service', 'Private Speedboat Rental', 'Rent a boat for the whole day with a captain.', 800, 480, 10, 'Antigua', JSON.stringify(['/images/speedboat.jpg']), 0);

  // Bookings
  const insertBooking = db.prepare('INSERT INTO bookings (user_id, service_id, booking_date, guests, total_price, status) VALUES (?, ?, ?, ?, ?, ?)');
  insertBooking.run(touristId, 1, '2023-12-01', 2, 150, 'confirmed');
  insertBooking.run(touristId, 3, '2023-12-02', 1, 150, 'pending');

  // Reviews
  const insertReview = db.prepare('INSERT INTO reviews (user_id, service_id, rating, comment) VALUES (?, ?, ?, ?)');
  insertReview.run(touristId, 1, 5, 'Amazing experience, highly recommend!');
  insertReview.run(touristId, 2, 4, 'Great hike but quite strenuous.');

  console.log('Seeding completed!');
}

seed().catch(err => {
  console.error('Error seeding database:', err);
});
