'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const [users] = await queryInterface.sequelize.query(
      'SELECT id, username, email FROM "Users"'
    );
    const byEmail = Object.fromEntries(users.map((u) => [u.email, u]));
    const dino = byEmail['dino@mail.com'] || users[0];
    const dina = byEmail['dina@mail.com'] || users[1] || dino;
    const jane = byEmail['jane@pixtale.com'] || users[2] || dino;
    const testsAdmin = byEmail['tests@mail.com'] || users[0];

    if (!dino) return;

    const [categories] = await queryInterface.sequelize.query(
      'SELECT id, name FROM "Categories" ORDER BY id ASC'
    );
    if (categories.length === 0) return;
    const travelCat = categories.find((c) => /travel/i.test(c.name)) || categories[0];

    // 1. Demo Multi-Photo Carousel Post (3 foto) + @mention
    const carouselCaption =
      '[Carousel Demo] Jelajah 3 sudut terbaik akhir pekan bareng @dina #carousel #travel #pixtale';
    const [existingCarousel] = await queryInterface.sequelize.query(
      'SELECT id FROM "Posts" WHERE caption = :caption LIMIT 1',
      { replacements: { caption: carouselCaption } }
    );

    const carouselImages = [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80',
      'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&q=80',
    ];

    let carouselPostId = existingCarousel[0]?.id;
    if (!carouselPostId) {
      await queryInterface.bulkInsert('Posts', [
        {
          caption: carouselCaption,
          imageUrl: carouselImages[0],
          userId: dino.id,
          categoryId: travelCat.id,
          createdAt: now,
          updatedAt: now,
        },
      ]);

      const [inserted] = await queryInterface.sequelize.query(
        'SELECT id FROM "Posts" WHERE caption = :caption LIMIT 1',
        { replacements: { caption: carouselCaption } }
      );
      carouselPostId = inserted[0]?.id;
    }

    if (carouselPostId) {
      const [existingMedia] = await queryInterface.sequelize.query(
        'SELECT id FROM "PostMedia" WHERE "postId" = :postId LIMIT 1',
        { replacements: { postId: carouselPostId } }
      );
      if (existingMedia.length === 0) {
        await queryInterface.bulkInsert(
          'PostMedia',
          carouselImages.map((imageUrl, idx) => ({
            postId: carouselPostId,
            imageUrl,
            sortOrder: idx,
            createdAt: now,
            updatedAt: now,
          }))
        );
      }

      // 2. Demo 1-level Threaded Comments + @mention
      const parentMsg = 'Keren banget rangkaian fotonya @dino! Slide kedua paling estetik 🔥';
      const [existingParent] = await queryInterface.sequelize.query(
        'SELECT id FROM "Comments" WHERE "postId" = :postId AND message = :message LIMIT 1',
        { replacements: { postId: carouselPostId, message: parentMsg } }
      );

      let parentCommentId = existingParent[0]?.id;
      if (!parentCommentId) {
        await queryInterface.bulkInsert('Comments', [
          {
            message: parentMsg,
            userId: dina.id,
            postId: carouselPostId,
            parentId: null,
            createdAt: now,
            updatedAt: now,
          },
        ]);
        const [insertedParent] = await queryInterface.sequelize.query(
          'SELECT id FROM "Comments" WHERE "postId" = :postId AND message = :message LIMIT 1',
          { replacements: { postId: carouselPostId, message: parentMsg } }
        );
        parentCommentId = insertedParent[0]?.id;
      }

      if (parentCommentId) {
        const replyMsg = `@${dina.username} setuju banget, komposisi warnanya rapi!`;
        const [existingReply] = await queryInterface.sequelize.query(
          'SELECT id FROM "Comments" WHERE "parentId" = :parentId AND message = :message LIMIT 1',
          { replacements: { parentId: parentCommentId, message: replyMsg } }
        );
        if (existingReply.length === 0) {
          await queryInterface.bulkInsert('Comments', [
            {
              message: replyMsg,
              userId: jane.id,
              postId: carouselPostId,
              parentId: parentCommentId,
              createdAt: new Date(now.getTime() + 60_000),
              updatedAt: new Date(now.getTime() + 60_000),
            },
          ]);
        }

        // 3. Demo Reports Queue (1 open + 1 resolved)
        const [existingReports] = await queryInterface.sequelize.query(
          'SELECT id FROM "Reports" LIMIT 1'
        );
        if (existingReports.length === 0) {
          await queryInterface.bulkInsert('Reports', [
            {
              reporterId: jane.id,
              targetType: 'post',
              targetId: carouselPostId,
              reason: 'spam',
              description: 'Contoh laporan terbuka untuk demo antrean moderasi Admin CMS',
              status: 'open',
              resolvedBy: null,
              resolutionNote: null,
              resolvedAt: null,
              createdAt: now,
              updatedAt: now,
            },
            {
              reporterId: dino.id,
              targetType: 'comment',
              targetId: parentCommentId,
              reason: 'other',
              description: 'Contoh riwayat laporan yang telah selesai ditinjau',
              status: 'resolved',
              resolvedBy: testsAdmin.id,
              resolutionNote: 'Sudah ditinjau dan dinyatakan aman oleh tim moderasi',
              resolvedAt: now,
              createdAt: new Date(now.getTime() - 3600_000),
              updatedAt: now,
            },
          ]);
        }
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Reports', null, {});
    await queryInterface.bulkDelete('PostMedia', null, {});
  },
};
