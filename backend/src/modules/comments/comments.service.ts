import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ReactionType, Roles } from '@prisma/client';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

type CurrentUser = { id: number; role: Roles };

/** Izohni like/dislike sonlari bilan qaytaradi. */
function withCounts(comment: any) {
  const reactions = comment.reactions ?? [];

  return {
    ...comment,
    reactions: undefined,
    likes: reactions.filter((r: any) => r.type === ReactionType.LIKE).length,
    dislikes: reactions.filter((r: any) => r.type === ReactionType.DISLIKE)
      .length,
    replies: comment.replies?.map(withCounts),
  };
}

const studentSelect = { id: true, fullname: true, photo: true };

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Kurs sahifasidagi izohlar. `courseId` berilsa faqat o'sha kursniki va
   * javoblari (`replies`) bilan birga qaytadi — admin moderatsiya jadvali esa
   * `courseId` siz, `search` bilan chaqiradi.
   */
  async findAll(courseId?: number, search?: string) {
    const data = await this.prisma.comment.findMany({
      where: {
        ...(courseId ? { courseId, parentId: null } : {}),
        ...(search
          ? {
              student: {
                fullname: { contains: search, mode: 'insensitive' as const },
              },
            }
          : {}),
      },
      include: {
        student: { select: studentSelect },
        course: { select: { id: true, name: true } },
        reactions: { select: { type: true } },
        replies: {
          orderBy: { created_at: 'asc' },
          include: {
            student: { select: studentSelect },
            reactions: { select: { type: true } },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return { success: true, data: data.map(withCounts) };
  }

  async findOne(id: number) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      include: {
        student: { select: studentSelect },
        course: { select: { id: true, name: true } },
        reactions: { select: { type: true } },
        replies: {
          orderBy: { created_at: 'asc' },
          include: {
            student: { select: studentSelect },
            reactions: { select: { type: true } },
          },
        },
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found with this id!');
    }

    return { success: true, data: withCounts(comment) };
  }

  async create(payload: CreateCommentDto, currentUser: CurrentUser) {
    const course = await this.prisma.course.findUnique({
      where: { id: payload.courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found with this id!');
    }

    if (payload.parentId) {
      const parent = await this.prisma.comment.findUnique({
        where: { id: payload.parentId },
      });

      if (!parent) {
        throw new NotFoundException('Parent comment not found with this id!');
      }
    }

    const created = await this.prisma.comment.create({
      data: {
        courseId: payload.courseId,
        studentId: currentUser.id,
        parentId: payload.parentId,
        text: payload.text,
      },
      include: { student: { select: studentSelect } },
    });

    return {
      success: true,
      message: 'Comment created successfully!',
      data: created,
    };
  }

  async update(
    id: number,
    payload: UpdateCommentDto,
    currentUser: CurrentUser,
  ) {
    await this.ensureCanModify(id, currentUser);

    await this.prisma.comment.update({
      where: { id },
      data: { text: payload.text },
    });

    return { success: true, message: 'Comment updated successfully!' };
  }

  async remove(id: number, currentUser: CurrentUser) {
    await this.ensureCanModify(id, currentUser);

    await this.prisma.comment.delete({ where: { id } });

    return { success: true, message: 'Comment deleted successfully!' };
  }

  /**
   * Like/dislike. Xuddi shu tugma qayta bosilsa reaksiya bekor qilinadi,
   * boshqasi bosilsa almashtiriladi.
   */
  async react(id: number, type: ReactionType, currentUser: CurrentUser) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });

    if (!comment) {
      throw new NotFoundException('Comment not found with this id!');
    }

    const existing = await this.prisma.commentReaction.findUnique({
      where: {
        commentId_studentId: { commentId: id, studentId: currentUser.id },
      },
    });

    if (!existing) {
      await this.prisma.commentReaction.create({
        data: { commentId: id, studentId: currentUser.id, type },
      });
    } else if (existing.type === type) {
      await this.prisma.commentReaction.delete({ where: { id: existing.id } });
    } else {
      await this.prisma.commentReaction.update({
        where: { id: existing.id },
        data: { type },
      });
    }

    const reactions = await this.prisma.commentReaction.findMany({
      where: { commentId: id },
      select: { type: true, studentId: true },
    });

    return {
      success: true,
      message: 'Reaction saved successfully!',
      data: {
        commentId: id,
        likes: reactions.filter((r) => r.type === ReactionType.LIKE).length,
        dislikes: reactions.filter((r) => r.type === ReactionType.DISLIKE)
          .length,
        my_reaction:
          reactions.find((r) => r.studentId === currentUser.id)?.type ?? null,
      },
    };
  }

  /** Izohni faqat egasi yoki admin o'zgartira/o'chira oladi. */
  private async ensureCanModify(id: number, currentUser: CurrentUser) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });

    if (!comment) {
      throw new NotFoundException('Comment not found with this id!');
    }

    const isAdmin =
      currentUser.role === Roles.ADMIN || currentUser.role === Roles.SUPERADMIN;

    if (!isAdmin && comment.studentId !== currentUser.id) {
      throw new ForbiddenException('You can only modify your own comment!');
    }

    return comment;
  }
}
