'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    const expiresIn22Hours = new Date(now.getTime() + 22 * 60 * 60 * 1000);

    const users = await queryInterface.sequelize.query('SELECT id, username FROM "Users";', {
      type: Sequelize.QueryTypes.SELECT,
    });
    const userId = (username) => users.find((u) => u.username === username)?.id;

    // Bersihkan story yang sudah kedaluwarsa sebelum menyemai story demo baru
    await queryInterface.sequelize.query('DELETE FROM "Stories" WHERE "expiresAt" <= NOW();');

    const activeStories = await queryInterface.sequelize.query(
      'SELECT "imageUrl" FROM "Stories" WHERE "expiresAt" > NOW();',
      { type: Sequelize.QueryTypes.SELECT }
    );
    const activeUrls = new Set(activeStories.map((s) => s.imageUrl));

    const demoStories = [
      {
        userId: userId('jane'),
        imageUrl: 'https://picsum.photos/seed/story-jane-1/720/1280',
        createdAt: new Date(now.getTime() - 2 * 3600 * 1000),
      },
      {
        userId: userId('jane'),
        imageUrl: 'https://picsum.photos/seed/story-jane-2/720/1280',
        createdAt: new Date(now.getTime() - 1 * 3600 * 1000),
      },
      {
        userId: userId('dina') || userId('john'),
        imageUrl: 'https://picsum.photos/seed/story-dina-1/720/1280',
        createdAt: new Date(now.getTime() - 90 * 60 * 1000),
      },
      {
        userId: userId('john'),
        imageUrl: 'https://picsum.photos/seed/story-john-1/720/1280',
        createdAt: new Date(now.getTime() - 45 * 60 * 1000),
      },
      {
        userId: userId('vincent') || userId('admin'),
        imageUrl: 'https://picsum.photos/seed/story-vincent-1/720/1280',
        createdAt: new Date(now.getTime() - 20 * 60 * 1000),
      },
    ].filter((s) => s.userId && !activeUrls.has(s.imageUrl));

    if (demoStories.length > 0) {
      await queryInterface.bulkInsert(
        'Stories',
        demoStories.map((s) => ({
          ...s,
          expiresAt: expiresIn22Hours,
          updatedAt: now,
        }))
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('StoryViews', null, {});
    await queryInterface.bulkDelete('Stories', null, {});
  },
};
