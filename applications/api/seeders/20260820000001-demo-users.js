'use strict';

const bcrypt = require('bcryptjs');

const SEED_USERS = [
  { username: 'admin', email: 'admin@pixtale.com', role: 'admin', fullName: 'Admin PixTale' },
  { username: 'jane', email: 'jane@pixtale.com', role: 'user', fullName: 'Jane Doe' },
  { username: 'john', email: 'john@pixtale.com', role: 'user', fullName: 'John Smith' },
  { username: 'vincent', email: 'vincent@owner.com', role: 'admin', fullName: 'Vincent Owner' },
  { username: 'adminmail', email: 'admin@mail.com', role: 'admin', fullName: 'Admin Mail' },
  { username: 'testsadmin', email: 'tests@mail.com', role: 'admin', fullName: 'Tests Admin' },
  { username: 'dino', email: 'dino@mail.com', role: 'user', fullName: 'Dino Member' },
  { username: 'dina', email: 'dina@mail.com', role: 'user', fullName: 'Dina Member' },
];

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    const hashedPassword = await bcrypt.hash('123', 10);

    const existingUsers = await queryInterface.sequelize.query(
      'SELECT id, email FROM "Users";',
      { type: Sequelize.QueryTypes.SELECT }
    );
    const existingByEmail = new Map(existingUsers.map((u) => [u.email, u.id]));

    const toInsert = SEED_USERS.filter((u) => !existingByEmail.has(u.email)).map((u) => ({
      username: u.username,
      email: u.email,
      password: hashedPassword,
      role: u.role,
      createdAt: now,
      updatedAt: now,
    }));

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert('Users', toInsert, { ignoreDuplicates: true });
    }

    const allSeeded = await queryInterface.sequelize.query(
      'SELECT id, email FROM "Users";',
      { type: Sequelize.QueryTypes.SELECT }
    );
    const userIdByEmail = new Map(allSeeded.map((u) => [u.email, u.id]));

    const existingProfiles = await queryInterface.sequelize.query(
      'SELECT "userId" FROM "Profiles";',
      { type: Sequelize.QueryTypes.SELECT }
    );
    const profileUserIds = new Set(existingProfiles.map((p) => p.userId));

    const profilesToInsert = SEED_USERS.filter((u) => {
      const uid = userIdByEmail.get(u.email);
      return uid && !profileUserIds.has(uid);
    }).map((u) => ({
      fullName: u.fullName,
      userId: userIdByEmail.get(u.email),
      createdAt: now,
      updatedAt: now,
    }));

    if (profilesToInsert.length > 0) {
      await queryInterface.bulkInsert('Profiles', profilesToInsert, { ignoreDuplicates: true });
    }
  },

  async down(queryInterface) {
    const emails = SEED_USERS.map((u) => u.email);
    await queryInterface.bulkDelete('Profiles', null, {});
    await queryInterface.bulkDelete('Users', { email: emails }, {});
  },
};
