import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { Post } from './entities/post.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name)
    private readonly postModel: Model<Post>,
  ) {}

  async create(createPostDto: CreatePostDto, userId: string) {
    const post = await this.postModel.findOne({ title: createPostDto.title });
    if (post) throw new ConflictException('Post title already used');

    return this.postModel.create({
      ...createPostDto,
      author: userId,
    });
  }

  async findAll() {
    return this.postModel
      .find()
      .populate('author', 'name email')
      .sort({ createdAt: -1 });
  }

  async update(id: string, updatePostDto: UpdatePostDto, userId: string) {
    const post = await this.postModel.findById(id);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.author.toString() !== userId) {
      throw new ForbiddenException('You can only update your own posts');
    }

    Object.assign(post, updatePostDto);

    return post.save();
  }

  async delete(id: string, userId: string) {
    const post = await this.postModel.findById(id);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.author.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await post.deleteOne();

    return {
      message: 'Post deleted successfully',
    };
  }
}
