'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PostMedia extends Model {
    static associate(models) {
      PostMedia.belongsTo(models.Post, { foreignKey: 'postId' });
    }
  }

  PostMedia.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      postId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'Posts', key: 'id' },
      },
      imageUrl: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: 'PostMedia',
      tableName: 'PostMedia',
      timestamps: true,
    }
  );

  return PostMedia;
};
