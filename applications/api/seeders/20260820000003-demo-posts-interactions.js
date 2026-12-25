'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    const users = await queryInterface.sequelize.query('SELECT id, username FROM "Users";', {
      type: Sequelize.QueryTypes.SELECT,
    });
    const categories = await queryInterface.sequelize.query('SELECT id, name FROM "Categories";', {
      type: Sequelize.QueryTypes.SELECT,
    });

    const userId = (username) => users.find((u) => u.username === username)?.id;
    const categoryId = (name) => categories.find((c) => c.name === name)?.id || categories[0]?.id;

    const existingPosts = await queryInterface.sequelize.query('SELECT caption FROM "Posts";', {
      type: Sequelize.QueryTypes.SELECT,
    });
    const existingCaptions = new Set(existingPosts.map((p) => p.caption));

    const demoPosts = [
      {
        caption: 'Liburan ke Bali bareng teman-teman 🏝️ #bali #sunset #travel',
        imageUrl: 'https://picsum.photos/seed/pixtale-bali/800/800',
        userId: userId('jane'),
        categoryId: categoryId('Travel'),
      },
      {
        caption: 'Kopi pagi ini enak banget, siap produktif ☕ #coffee #morning #foodie',
        imageUrl: 'https://picsum.photos/seed/pixtale-coffee/800/800',
        userId: userId('john'),
        categoryId: categoryId('Food'),
      },
      {
        caption: 'Eksplorasi sudut kota sore hari 📸 #streetphotography #citylife #goldenhour',
        imageUrl: 'https://picsum.photos/seed/pixtale-street/800/800',
        userId: userId('dino') || userId('jane'),
        categoryId: categoryId('Travel'),
      },
      {
        caption: 'Setup meja kerja minimalis minggu ini 💻 #desksetup #tech #minimalism',
        imageUrl: 'https://picsum.photos/seed/pixtale-desk/800/800',
        userId: userId('dina') || userId('john'),
        categoryId: categoryId('Tech'),
      },
      {
        caption: 'Brunch akhir pekan yang segar dan sehat 🥑 #brunch #foodie #healthy',
        imageUrl: 'https://picsum.photos/seed/pixtale-brunch/800/800',
        userId: userId('vincent') || userId('admin'),
        categoryId: categoryId('Food'),
      },
    ].filter((p) => p.userId && p.categoryId && !existingCaptions.has(p.caption));

    if (demoPosts.length > 0) {
      await queryInterface.bulkInsert(
        'Posts',
        demoPosts.map((p, idx) => ({
          ...p,
          createdAt: new Date(now.getTime() - (demoPosts.length - idx) * 3600 * 1000),
          updatedAt: now,
        }))
      );
    }

    const posts = await queryInterface.sequelize.query('SELECT id, caption, "userId" FROM "Posts" ORDER BY id ASC;', {
      type: Sequelize.QueryTypes.SELECT,
    });
    const firstPost = posts[0];
    if (!firstPost) return;

    const existingComments = await queryInterface.sequelize.query(
      'SELECT id FROM "Comments" WHERE "postId" = :postId LIMIT 1;',
      { replacements: { postId: firstPost.id }, type: Sequelize.QueryTypes.SELECT }
    );

    if (existingComments.length === 0 && userId('john') && userId('jane')) {
      await queryInterface.bulkInsert('Comments', [
        {
          message: 'Keren banget view-nya! 🔥',
          postId: firstPost.id,
          userId: userId('john'),
          createdAt: now,
          updatedAt: now,
        },
      ]);

      await queryInterface.bulkInsert(
        'Likes',
        [
          { userId: userId('john'), postId: firstPost.id, createdAt: now, updatedAt: now },
          ...(userId('dino') ? [{ userId: userId('dino'), postId: firstPost.id, createdAt: now, updatedAt: now }] : []),
        ],
        { ignoreDuplicates: true }
      );

      if (userId('dino') && userId('dina')) {
        await queryInterface.bulkInsert(
          'Follows',
          [
            { followerId: userId('dino'), followingId: userId('jane'), createdAt: now, updatedAt: now },
            { followerId: userId('dino'), followingId: userId('dina'), createdAt: now, updatedAt: now },
          ],
          { ignoreDuplicates: true }
        );
      }

      await queryInterface.bulkInsert('Notifications', [
        {
          type: 'comment',
          message: 'john mengomentari post kamu',
          isRead: false,
          recipientId: firstPost.userId,
          actorId: userId('john'),
          postId: firstPost.id,
          createdAt: now,
          updatedAt: now,
        },
        {
          type: 'like',
          message: 'john menyukai post kamu',
          isRead: false,
          recipientId: firstPost.userId,
          actorId: userId('john'),
          postId: firstPost.id,
          createdAt: now,
          updatedAt: now,
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Notifications', null, {});
    await queryInterface.bulkDelete('Likes', null, {});
    await queryInterface.bulkDelete('Comments', null, {});
    await queryInterface.bulkDelete('Posts', null, {});
  },
};
