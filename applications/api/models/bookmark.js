'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Bookmark extends Model {
    static associate(models) {
      Bookmark.belongsTo(models.User, { foreignKey: 'userId' });
      Bookmark.belongsTo(models.Post, { foreignKey: 'postId' });
    }
  }

  Bookmark.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      postId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Posts', key: 'id' },
      },
    },
    {
      sequelize,
      modelName: 'Bookmark',
      tableName: 'Bookmarks',
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ['userId', 'postId'],
          name: 'bookmarks_user_id_post_id_unique',
        },
      ],
    }
  );

  return Bookmark;
};
