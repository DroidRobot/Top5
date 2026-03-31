import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'alice@example.com' },
      update: {},
      create: {
        email: 'alice@example.com',
        username: 'alice',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
        bio: 'Music lover and concert enthusiast',
      },
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        email: 'bob@example.com',
        username: 'bob',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
        bio: 'Hip-hop head since day one',
      },
    }),
    prisma.user.upsert({
      where: { email: 'charlie@example.com' },
      update: {},
      create: {
        email: 'charlie@example.com',
        username: 'charlie',
        password: hashedPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie',
        bio: 'Rock and metal forever',
      },
    }),
  ]);

  console.log(`Created ${users.length} users`);

  // Create top 5 lists
  const topFives = await Promise.all([
    prisma.topFive.upsert({
      where: { userId: users[0].id },
      update: {},
      create: {
        userId: users[0].id,
        visibility: 'public',
        artists: {
          create: [
            { name: 'Taylor Swift', rank: 1, note: 'The storyteller' },
            { name: 'Beyonce', rank: 2, note: 'Queen Bey' },
            { name: 'Adele', rank: 3, note: 'Voice of an angel' },
            { name: 'Ed Sheeran', rank: 4, note: 'Loop pedal master' },
            { name: 'Bruno Mars', rank: 5, note: 'Mr. Entertainment' },
          ],
        },
      },
    }),
    prisma.topFive.upsert({
      where: { userId: users[1].id },
      update: {},
      create: {
        userId: users[1].id,
        visibility: 'public',
        artists: {
          create: [
            { name: 'Kendrick Lamar', rank: 1, note: 'GOAT status' },
            { name: 'J. Cole', rank: 2, note: 'Dreamville forever' },
            { name: 'Drake', rank: 3, note: 'Hit after hit' },
            { name: 'Travis Scott', rank: 4, note: 'Production genius' },
            { name: 'Tyler, The Creator', rank: 5, note: 'Creative mastermind' },
          ],
        },
      },
    }),
    prisma.topFive.upsert({
      where: { userId: users[2].id },
      update: {},
      create: {
        userId: users[2].id,
        visibility: 'public',
        artists: {
          create: [
            { name: 'Metallica', rank: 1, note: 'Masters of puppets' },
            { name: 'Led Zeppelin', rank: 2, note: 'Timeless legends' },
            { name: 'Pink Floyd', rank: 3, note: 'Progressive perfection' },
            { name: 'Queen', rank: 4, note: 'Bohemian rhapsody' },
            { name: 'AC/DC', rank: 5, note: 'Highway to heaven' },
          ],
        },
      },
    }),
  ]);

  console.log(`Created ${topFives.length} top five lists`);

  // Create some follows
  await prisma.follow.createMany({
    data: [
      { followerId: users[0].id, followingId: users[1].id },
      { followerId: users[0].id, followingId: users[2].id },
      { followerId: users[1].id, followingId: users[0].id },
      { followerId: users[2].id, followingId: users[0].id },
    ],
    skipDuplicates: true,
  });

  console.log('Created follow relationships');

  // Create some likes
  await prisma.like.createMany({
    data: [
      { userId: users[0].id, topFiveId: topFives[1].id },
      { userId: users[1].id, topFiveId: topFives[0].id },
      { userId: users[2].id, topFiveId: topFives[0].id },
      { userId: users[2].id, topFiveId: topFives[1].id },
    ],
    skipDuplicates: true,
  });

  console.log('Created likes');

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
