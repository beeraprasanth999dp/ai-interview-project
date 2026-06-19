const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  await prisma.question.createMany({
    data: [
      {
        text: 'What is the difference between a list and a tuple in Python?',
        topic: 'Data Structures',
        difficulty: 'Easy',
        rubric: 'List is mutable, tuple is immutable. Lists use [], tuples use (). Tuples are generally faster and use less memory.'
      },
      {
        text: 'Explain how a decorator works in Python.',
        topic: 'Functions',
        difficulty: 'Medium',
        rubric: 'A decorator is a function that takes another function as an argument and extends its behavior without explicitly modifying it. It uses the @ symbol.'
      },
      {
        text: 'What does the `yield` keyword do in Python?',
        topic: 'Generators',
        difficulty: 'Medium',
        rubric: 'Yield pauses the function saving all its states and later continues from there on successive calls. It is used to create a generator instead of returning a single value.'
      }
    ]
  });
  console.log('Database seeded with questions!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
