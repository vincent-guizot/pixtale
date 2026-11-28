'use strict';

/**
 * Tabel Bookmarks (Saved Posts).
 * - Satu user hanya bisa mem-bookmark satu post sekali -> unique (userId, postId).
 * - Bookmark ikut terhapus otomatis kalau user atau post-nya dihapus (CASCADE).
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Bookmarks', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      postId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Posts', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Composite unique: cegah bookmark ganda. Index ini juga melayani lookup
    // "bookmark milik user X" karena userId adalah kolom terdepan.
    await queryInterface.addConstraint('Bookmarks', {
      fields: ['userId', 'postId'],
      type: 'unique',
      name: 'bookmarks_user_id_post_id_unique',
    });

    // Index untuk subquery EXISTS/COUNT berdasarkan postId
    await queryInterface.addIndex('Bookmarks', ['postId'], { name: 'bookmarks_post_id_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Bookmarks');
  },
};
