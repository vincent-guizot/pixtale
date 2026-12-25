const { Category, Post } = require('../models');
const AppError = require('../utils/AppError');

class CategoryService {
  async findAll() {
    return Category.findAll({ order: [['name', 'ASC']] });
  }

  async findById(id) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async create({ name, description }) {
    const cleanName = String(name || '').trim();
    if (!cleanName) {
      throw new AppError('Category name is required', 400);
    }
    return Category.create({ name: cleanName, description: description ?? null });
  }

  async update(id, { name, description }) {
    const category = await this.findById(id);
    if (name !== undefined && !String(name).trim()) {
      throw new AppError('Category name cannot be empty', 400);
    }
    await category.update({
      ...(name !== undefined && { name: String(name).trim() }),
      ...(description !== undefined && { description }),
    });
    return category;
  }

  async delete(id) {
    const category = await this.findById(id);
    const postsCount = await Post.count({ where: { categoryId: category.id } });
    if (postsCount > 0) {
      throw new AppError(
        'Cannot delete category that still has posts',
        409,
        `Category is still used by ${postsCount} post(s)`
      );
    }
    await category.destroy();
    return true;
  }
}

module.exports = new CategoryService();
