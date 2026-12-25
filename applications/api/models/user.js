'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasOne(models.Profile, { foreignKey: 'userId', onDelete: 'CASCADE' });
      User.hasMany(models.Post, { foreignKey: 'userId', onDelete: 'CASCADE' });
      User.hasMany(models.Comment, { foreignKey: 'userId', onDelete: 'CASCADE' });
      User.belongsToMany(models.Post, {
        through: models.Like,
        foreignKey: 'userId',
        otherKey: 'postId',
        as: 'likedPosts',
      });
      // Post yang disimpan (bookmark) oleh user ini
      User.hasMany(models.Bookmark, { foreignKey: 'userId', onDelete: 'CASCADE' });
      // Stories 24 jam milik user & riwayat lihat story
      if (models.Story) {
        User.hasMany(models.Story, { foreignKey: 'userId', onDelete: 'CASCADE' });
      }
      if (models.StoryView) {
        User.hasMany(models.StoryView, { foreignKey: 'viewerId', onDelete: 'CASCADE' });
      }
      if (models.Report) {
        User.hasMany(models.Report, {
          as: 'submittedReports',
          foreignKey: 'reporterId',
          onDelete: 'CASCADE',
        });
        User.hasMany(models.Report, {
          as: 'resolvedReports',
          foreignKey: 'resolvedBy',
          onDelete: 'SET NULL',
        });
      }
      // Notifikasi yang DITERIMA user ini (mis. post-nya di-like/comment orang lain)
      User.hasMany(models.Notification, {
        as: 'notifications',
        foreignKey: 'recipientId',
        onDelete: 'CASCADE',
      });
      // Notifikasi yang DIPICU oleh user ini (dia yang like/comment)
      User.hasMany(models.Notification, {
        as: 'triggeredNotifications',
        foreignKey: 'actorId',
        onDelete: 'CASCADE',
      });
      // Relasi Follows
      User.hasMany(models.Follow, {
        as: 'followingRelations',
        foreignKey: 'followerId',
        onDelete: 'CASCADE',
      });
      User.hasMany(models.Follow, {
        as: 'followerRelations',
        foreignKey: 'followingId',
        onDelete: 'CASCADE',
      });
      User.belongsToMany(models.User, {
        through: models.Follow,
        as: 'following',
        foreignKey: 'followerId',
        otherKey: 'followingId',
      });
      User.belongsToMany(models.User, {
        through: models.Follow,
        as: 'followers',
        foreignKey: 'followingId',
        otherKey: 'followerId',
      });
    }

    // Pastikan password tidak pernah ikut ter-serialize ke response
    toJSON() {
      const values = { ...this.get() };
      delete values.password;
      return values;
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: { notEmpty: true },
      },
      email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      role: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'user',
      },
      isSuspended: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      suspendedUntil: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      suspensionReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'Users',
      timestamps: true,
    }
  );

  return User;
};
