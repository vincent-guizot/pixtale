'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class StoryView extends Model {
    static associate(models) {
      StoryView.belongsTo(models.Story, { foreignKey: 'storyId' });
      StoryView.belongsTo(models.User, { as: 'viewer', foreignKey: 'viewerId' });
    }
  }

  StoryView.init(
    {
      storyId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'Stories', key: 'id' },
      },
      viewerId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      viewedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: 'StoryView',
      tableName: 'StoryViews',
      timestamps: false,
    }
  );

  return StoryView;
};
