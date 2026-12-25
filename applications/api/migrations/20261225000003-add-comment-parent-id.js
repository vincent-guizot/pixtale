'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Comments', 'parentId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'Comments', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    await queryInterface.addIndex('Comments', ['parentId'], {
      name: 'comments_parent_id_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('Comments', 'comments_parent_id_idx');
    await queryInterface.removeColumn('Comments', 'parentId');
  },
};
