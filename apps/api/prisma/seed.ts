import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { email: 'admin@example.com', password, name: 'Admin', role: 'ADMIN' },
  });

  const mod = await prisma.user.upsert({
    where: { email: 'mod@example.com' },
    update: {},
    create: { email: 'mod@example.com', password, name: 'Moderator', role: 'MOD' },
  });

  const member = await prisma.user.upsert({
    where: { email: 'member@example.com' },
    update: {},
    create: { email: 'member@example.com', password, name: 'Member', role: 'MEMBER' },
  });

  // User profiles
  await prisma.userProfile.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id, bio: 'Community Administrator' },
  });
  await prisma.userProfile.upsert({
    where: { userId: mod.id },
    update: {},
    create: { userId: mod.id, bio: 'Community Moderator' },
  });
  await prisma.userProfile.upsert({
    where: { userId: member.id },
    update: {},
    create: { userId: member.id, bio: 'Community Member' },
  });

  // Communities
  const community = await prisma.community.upsert({
    where: { slug: 'main-community' },
    update: {},
    create: {
      name: 'Main Community',
      slug: 'main-community',
      description: 'The primary community for all discussions',
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: 'OWNER' },
          { userId: mod.id, role: 'MOD' },
          { userId: member.id, role: 'MEMBER' },
        ],
      },
    },
  });

  // Categories
  const catGeneral = await prisma.category.upsert({
    where: { slug: 'general' },
    update: {},
    create: { name: 'General', slug: 'general', desc: 'General discussion', communityId: community.id },
  });

  const catHelp = await prisma.category.upsert({
    where: { slug: 'help' },
    update: {},
    create: { name: 'Help & Support', slug: 'help', desc: 'Ask questions and get help', communityId: community.id },
  });

  // Tags
  const tagAnnounce = await prisma.tag.upsert({
    where: { slug: 'announcement' },
    update: {},
    create: { name: 'Announcement', slug: 'announcement' },
  });

  const tagQuestion = await prisma.tag.upsert({
    where: { slug: 'question' },
    update: {},
    create: { name: 'Question', slug: 'question' },
  });

  // Post (idempotent)
  const post = await prisma.post.upsert({
    where: { id: 'welcome-post-' + catGeneral.id },
    update: {},
    create: {
      id: 'welcome-post-' + catGeneral.id,
      title: 'Welcome to the Community Forum',
      contentMd: 'Welcome! Use this space to discuss, ask questions, and chat in real time.',
      authorId: admin.id,
      categoryId: catGeneral.id,
      tags: { connect: [{ id: tagAnnounce.id }] },
    },
  });

  await prisma.comment.create({
    data: {
      postId: post.id,
      authorId: member.id,
      contentMd: 'Great platform! Looking forward to the chat features.',
    },
  });

  // Room
  const room = await prisma.room.upsert({
    where: { slug: 'general' },
    update: {},
    create: {
      kind: 'CHANNEL',
      name: 'General',
      slug: 'general',
      members: {
        create: [
          { userId: admin.id },
          { userId: mod.id },
          { userId: member.id },
        ],
      },
    },
  });

  await prisma.message.create({
    data: {
      roomId: room.id,
      authorId: admin.id,
      text: 'Welcome to the general chat channel!',
    },
  });

  // Notification preferences
  await prisma.notificationPreference.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id },
  });
  await prisma.notificationPreference.upsert({
    where: { userId: mod.id },
    update: {},
    create: { userId: mod.id },
  });
  await prisma.notificationPreference.upsert({
    where: { userId: member.id },
    update: {},
    create: { userId: member.id },
  });

  console.log('Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
