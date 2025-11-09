// MongoDB initialization script
db = db.getSiblingDB('kurasim');

// Create collections
db.createCollection('users');
db.createCollection('scenarios');
db.createCollection('leads');

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.scenarios.createIndex({ user: 1, createdAt: -1 });
db.leads.createIndex({ email: 1 });
db.leads.createIndex({ createdAt: -1 });

print('KuraSim database initialized successfully');