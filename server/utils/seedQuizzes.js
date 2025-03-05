const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Quiz = require('../models/quizModel');
const User = require('../models/userModel');

dotenv.config();

const connectDB = require('../config/db');

const sampleQuizzes = [
  {
    title: "JavaScript Fundamentals",
    description: "Test your knowledge of JavaScript basics",
    category: "Programming",
    difficulty: "Easy",
    timeLimit: 30,
    isPublished: true,
    questions: [
      {
        question: "Which of the following is a primitive data type in JavaScript?",
        options: [
          { text: "Array", isCorrect: false },
          { text: "Object", isCorrect: false },
          { text: "String", isCorrect: true },
          { text: "Function", isCorrect: false }
        ]
      },
      {
        question: "What is the result of typeof null?",
        options: [
          { text: "null", isCorrect: false },
          { text: "undefined", isCorrect: false },
          { text: "object", isCorrect: true },
          { text: "number", isCorrect: false }
        ]
      },
      {
        question: "Which method is used to add an element to the end of an array?",
        options: [
          { text: "push()", isCorrect: true },
          { text: "pop()", isCorrect: false },
          { text: "shift()", isCorrect: false },
          { text: "unshift()", isCorrect: false }
        ]
      },
      {
        question: "What is the correct way to declare a variable in JavaScript?",
        options: [
          { text: "var x = 10;", isCorrect: true },
          { text: "let x = 10;", isCorrect: true },
          { text: "const x = 10;", isCorrect: true },
          { text: "variable x = 10;", isCorrect: false }
        ]
      },
      {
        question: "Which operator is used for strict equality comparison?",
        options: [
          { text: "==", isCorrect: false },
          { text: "===", isCorrect: true },
          { text: "=", isCorrect: false },
          { text: "!=", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of the 'use strict' directive?",
        options: [
          { text: "To enable strict mode in JavaScript", isCorrect: true },
          { text: "To disable strict mode in JavaScript", isCorrect: false },
          { text: "To enable debugging mode", isCorrect: false },
          { text: "To enable testing mode", isCorrect: false }
        ]
      },
      {
        question: "Which method is used to convert a string to an integer?",
        options: [
          { text: "parseInt()", isCorrect: true },
          { text: "toString()", isCorrect: false },
          { text: "toInteger()", isCorrect: false },
          { text: "convertToInt()", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of the 'this' keyword in JavaScript?",
        options: [
          { text: "To refer to the current object", isCorrect: true },
          { text: "To create a new object", isCorrect: false },
          { text: "To delete an object", isCorrect: false },
          { text: "To clone an object", isCorrect: false }
        ]
      },
      {
        question: "Which event occurs when a user clicks on an HTML element?",
        options: [
          { text: "onclick", isCorrect: true },
          { text: "onmouseover", isCorrect: false },
          { text: "onchange", isCorrect: false },
          { text: "onload", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of the 'return' statement in a function?",
        options: [
          { text: "To specify the value to be returned by the function", isCorrect: true },
          { text: "To end the function execution", isCorrect: true },
          { text: "To start a new function", isCorrect: false },
          { text: "To debug the function", isCorrect: false }
        ]
      },
      {
        question: "Which method is used to remove the last element from an array?",
        options: [
          { text: "pop()", isCorrect: true },
          { text: "push()", isCorrect: false },
          { text: "shift()", isCorrect: false },
          { text: "unshift()", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of the 'try-catch' block?",
        options: [
          { text: "To handle errors in JavaScript", isCorrect: true },
          { text: "To create a loop", isCorrect: false },
          { text: "To define a function", isCorrect: false },
          { text: "To create an object", isCorrect: false }
        ]
      },
      {
        question: "Which method is used to join elements of an array into a string?",
        options: [
          { text: "join()", isCorrect: true },
          { text: "split()", isCorrect: false },
          { text: "concat()", isCorrect: false },
          { text: "merge()", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of the 'new' keyword in JavaScript?",
        options: [
          { text: "To create a new instance of an object", isCorrect: true },
          { text: "To delete an object", isCorrect: false },
          { text: "To modify an object", isCorrect: false },
          { text: "To clone an object", isCorrect: false }
        ]
      },
      {
        question: "Which method is used to check if an array includes a specific value?",
        options: [
          { text: "includes()", isCorrect: true },
          { text: "contains()", isCorrect: false },
          { text: "has()", isCorrect: false },
          { text: "find()", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Python Programming Basics",
    description: "Test your knowledge of Python fundamentals",
    category: "Programming",
    difficulty: "Easy",
    timeLimit: 30,
    isPublished: true,
    questions: [
      {
        question: "What is the correct way to create a list in Python?",
        options: [
          { text: "list = []", isCorrect: true },
          { text: "list = {}", isCorrect: false },
          { text: "list = ()", isCorrect: false },
          { text: "list = <>", isCorrect: false }
        ]
      },
      {
        question: "Which of the following is a Python comment?",
        options: [
          { text: "// This is a comment", isCorrect: false },
          { text: "# This is a comment", isCorrect: true },
          { text: "/* This is a comment */", isCorrect: false },
          { text: "-- This is a comment", isCorrect: false }
        ]
      },
      {
        question: "What is the output of print(2 ** 3)?",
        options: [
          { text: "6", isCorrect: false },
          { text: "8", isCorrect: true },
          { text: "9", isCorrect: false },
          { text: "4", isCorrect: false }
        ]
      },
      {
        question: "What is the correct way to create a dictionary in Python?",
        options: [
          { text: "dict = {}", isCorrect: true },
          { text: "dict = []", isCorrect: false },
          { text: "dict = ()", isCorrect: false },
          { text: "dict = <>", isCorrect: false }
        ]
      },
      {
        question: "Which method is used to add an element to a list?",
        options: [
          { text: "append()", isCorrect: true },
          { text: "add()", isCorrect: false },
          { text: "insert()", isCorrect: false },
          { text: "push()", isCorrect: false }
        ]
      },
      {
        question: "What is the output of print(len('Python'))?",
        options: [
          { text: "4", isCorrect: false },
          { text: "5", isCorrect: false },
          { text: "6", isCorrect: true },
          { text: "7", isCorrect: false }
        ]
      },
      {
        question: "Which operator is used for exponentiation in Python?",
        options: [
          { text: "**", isCorrect: true },
          { text: "^", isCorrect: false },
          { text: "^^", isCorrect: false },
          { text: "pow()", isCorrect: false }
        ]
      },
      {
        question: "What is the correct way to create a tuple in Python?",
        options: [
          { text: "tuple = ()", isCorrect: true },
          { text: "tuple = []", isCorrect: false },
          { text: "tuple = {}", isCorrect: false },
          { text: "tuple = <>", isCorrect: false }
        ]
      },
      {
        question: "Which method is used to remove an element from a list?",
        options: [
          { text: "remove()", isCorrect: true },
          { text: "delete()", isCorrect: false },
          { text: "pop()", isCorrect: false },
          { text: "erase()", isCorrect: false }
        ]
      },
      {
        question: "What is the output of print('Hello' * 3)?",
        options: [
          { text: "HelloHelloHello", isCorrect: true },
          { text: "Hello3", isCorrect: false },
          { text: "Error", isCorrect: false },
          { text: "3Hello", isCorrect: false }
        ]
      },
      {
        question: "Which function is used to convert a string to an integer?",
        options: [
          { text: "int()", isCorrect: true },
          { text: "str()", isCorrect: false },
          { text: "float()", isCorrect: false },
          { text: "char()", isCorrect: false }
        ]
      },
      {
        question: "What is the correct way to create a set in Python?",
        options: [
          { text: "set = set()", isCorrect: true },
          { text: "set = {}", isCorrect: false },
          { text: "set = []", isCorrect: false },
          { text: "set = ()", isCorrect: false }
        ]
      },
      {
        question: "Which method is used to sort a list in Python?",
        options: [
          { text: "sort()", isCorrect: true },
          { text: "order()", isCorrect: false },
          { text: "arrange()", isCorrect: false },
          { text: "organize()", isCorrect: false }
        ]
      },
      {
        question: "What is the output of print(10 / 3)?",
        options: [
          { text: "3.3333333333333335", isCorrect: true },
          { text: "3", isCorrect: false },
          { text: "3.0", isCorrect: false },
          { text: "Error", isCorrect: false }
        ]
      },
      {
        question: "Which operator is used for string concatenation in Python?",
        options: [
          { text: "+", isCorrect: true },
          { text: "&", isCorrect: false },
          { text: ".", isCorrect: false },
          { text: "||", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "World History",
    description: "Test your knowledge of major historical events",
    category: "History",
    difficulty: "Medium",
    timeLimit: 45,
    isPublished: true,
    questions: [
      {
        question: "Who was the first President of the United States?",
        options: [
          { text: "Thomas Jefferson", isCorrect: false },
          { text: "George Washington", isCorrect: true },
          { text: "John Adams", isCorrect: false },
          { text: "Benjamin Franklin", isCorrect: false }
        ]
      },
      {
        question: "In which year did World War II end?",
        options: [
          { text: "1943", isCorrect: false },
          { text: "1944", isCorrect: false },
          { text: "1945", isCorrect: true },
          { text: "1946", isCorrect: false }
        ]
      },
      {
        question: "Which ancient wonder was located in Alexandria?",
        options: [
          { text: "The Great Pyramid", isCorrect: false },
          { text: "The Lighthouse", isCorrect: true },
          { text: "The Hanging Gardens", isCorrect: false },
          { text: "The Colossus", isCorrect: false }
        ]
      },
      {
        question: "Who was the first Emperor of China?",
        options: [
          { text: "Qin Shi Huang", isCorrect: true },
          { text: "Sun Yat-sen", isCorrect: false },
          { text: "Kublai Khan", isCorrect: false },
          { text: "Confucius", isCorrect: false }
        ]
      },
      {
        question: "In which year did the French Revolution begin?",
        options: [
          { text: "1776", isCorrect: false },
          { text: "1789", isCorrect: true },
          { text: "1799", isCorrect: false },
          { text: "1804", isCorrect: false }
        ]
      },
      {
        question: "Who was the first Roman Emperor?",
        options: [
          { text: "Julius Caesar", isCorrect: false },
          { text: "Augustus", isCorrect: true },
          { text: "Nero", isCorrect: false },
          { text: "Marcus Aurelius", isCorrect: false }
        ]
      },
      {
        question: "Which civilization built Machu Picchu?",
        options: [
          { text: "Aztec", isCorrect: false },
          { text: "Maya", isCorrect: false },
          { text: "Inca", isCorrect: true },
          { text: "Olmec", isCorrect: false }
        ]
      },
      {
        question: "Who was the first Emperor of Japan?",
        options: [
          { text: "Jimmu", isCorrect: true },
          { text: "Hirohito", isCorrect: false },
          { text: "Meiji", isCorrect: false },
          { text: "Akihito", isCorrect: false }
        ]
      },
      {
        question: "In which year did the Berlin Wall fall?",
        options: [
          { text: "1987", isCorrect: false },
          { text: "1988", isCorrect: false },
          { text: "1989", isCorrect: true },
          { text: "1990", isCorrect: false }
        ]
      },
      {
        question: "Who was the first Emperor of the Holy Roman Empire?",
        options: [
          { text: "Charlemagne", isCorrect: true },
          { text: "Otto I", isCorrect: false },
          { text: "Henry IV", isCorrect: false },
          { text: "Frederick I", isCorrect: false }
        ]
      },
      {
        question: "Which civilization built the Great Wall of China?",
        options: [
          { text: "Qin Dynasty", isCorrect: true },
          { text: "Han Dynasty", isCorrect: false },
          { text: "Tang Dynasty", isCorrect: false },
          { text: "Ming Dynasty", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Advanced Mathematics",
    description: "Challenge yourself with complex mathematical concepts",
    category: "Mathematics",
    difficulty: "Hard",
    timeLimit: 60,
    isPublished: true,
    questions: [
      {
        question: "What is the derivative of x²?",
        options: [
          { text: "x", isCorrect: false },
          { text: "2x", isCorrect: true },
          { text: "x²", isCorrect: false },
          { text: "2x²", isCorrect: false }
        ]
      },
      {
        question: "What is the value of π (pi) to two decimal places?",
        options: [
          { text: "3.14", isCorrect: true },
          { text: "3.12", isCorrect: false },
          { text: "3.16", isCorrect: false },
          { text: "3.18", isCorrect: false }
        ]
      },
      {
        question: "What is the square root of 144?",
        options: [
          { text: "10", isCorrect: false },
          { text: "11", isCorrect: false },
          { text: "12", isCorrect: true },
          { text: "13", isCorrect: false }
        ]
      },
      {
        question: "What is the derivative of sin(x)?",
        options: [
          { text: "cos(x)", isCorrect: true },
          { text: "-sin(x)", isCorrect: false },
          { text: "tan(x)", isCorrect: false },
          { text: "sec(x)", isCorrect: false }
        ]
      },
      {
        question: "What is the integral of 2x?",
        options: [
          { text: "x² + C", isCorrect: true },
          { text: "2x² + C", isCorrect: false },
          { text: "x + C", isCorrect: false },
          { text: "2x + C", isCorrect: false }
        ]
      },
      {
        question: "What is the value of e (Euler's number) to two decimal places?",
        options: [
          { text: "2.71", isCorrect: true },
          { text: "2.72", isCorrect: false },
          { text: "2.70", isCorrect: false },
          { text: "2.73", isCorrect: false }
        ]
      },
      {
        question: "What is the derivative of e^x?",
        options: [
          { text: "e^x", isCorrect: true },
          { text: "xe^x", isCorrect: false },
          { text: "e^(x-1)", isCorrect: false },
          { text: "x", isCorrect: false }
        ]
      },
      {
        question: "What is the value of log₁₀(100)?",
        options: [
          { text: "2", isCorrect: true },
          { text: "1", isCorrect: false },
          { text: "3", isCorrect: false },
          { text: "4", isCorrect: false }
        ]
      },
      {
        question: "What is the derivative of ln(x)?",
        options: [
          { text: "1/x", isCorrect: true },
          { text: "x", isCorrect: false },
          { text: "1", isCorrect: false },
          { text: "e^x", isCorrect: false }
        ]
      },
      {
        question: "What is the value of i² (where i is the imaginary unit)?",
        options: [
          { text: "-1", isCorrect: true },
          { text: "1", isCorrect: false },
          { text: "i", isCorrect: false },
          { text: "-i", isCorrect: false }
        ]
      },
      {
        question: "What is the derivative of cos(x)?",
        options: [
          { text: "-sin(x)", isCorrect: true },
          { text: "sin(x)", isCorrect: false },
          { text: "-cos(x)", isCorrect: false },
          { text: "cos(x)", isCorrect: false }
        ]
      },
      {
        question: "What is the integral of 1/x?",
        options: [
          { text: "ln|x| + C", isCorrect: true },
          { text: "1/x² + C", isCorrect: false },
          { text: "x + C", isCorrect: false },
          { text: "x² + C", isCorrect: false }
        ]
      },
      {
        question: "What is the value of sin(π/2)?",
        options: [
          { text: "1", isCorrect: true },
          { text: "0", isCorrect: false },
          { text: "-1", isCorrect: false },
          { text: "1/2", isCorrect: false }
        ]
      },
      {
        question: "What is the derivative of tan(x)?",
        options: [
          { text: "sec²(x)", isCorrect: true },
          { text: "tan²(x)", isCorrect: false },
          { text: "cot(x)", isCorrect: false },
          { text: "csc(x)", isCorrect: false }
        ]
      },
      {
        question: "What is the value of cos(π)?",
        options: [
          { text: "-1", isCorrect: true },
          { text: "1", isCorrect: false },
          { text: "0", isCorrect: false },
          { text: "1/2", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "General Science",
    description: "Test your knowledge of basic scientific concepts",
    category: "Science",
    difficulty: "Medium",
    timeLimit: 45,
    isPublished: true,
    questions: [
      {
        question: "What is the chemical symbol for gold?",
        options: [
          { text: "Ag", isCorrect: false },
          { text: "Au", isCorrect: true },
          { text: "Fe", isCorrect: false },
          { text: "Cu", isCorrect: false }
        ]
      },
      {
        question: "Which planet is known as the Red Planet?",
        options: [
          { text: "Venus", isCorrect: false },
          { text: "Mars", isCorrect: true },
          { text: "Jupiter", isCorrect: false },
          { text: "Saturn", isCorrect: false }
        ]
      },
      {
        question: "What is the hardest natural substance?",
        options: [
          { text: "Gold", isCorrect: false },
          { text: "Iron", isCorrect: false },
          { text: "Diamond", isCorrect: true },
          { text: "Platinum", isCorrect: false }
        ]
      },
      {
        question: "What is the chemical symbol for silver?",
        options: [
          { text: "Ag", isCorrect: true },
          { text: "Si", isCorrect: false },
          { text: "Sr", isCorrect: false },
          { text: "Au", isCorrect: false }
        ]
      },
      {
        question: "Which is the largest planet in our solar system?",
        options: [
          { text: "Saturn", isCorrect: false },
          { text: "Jupiter", isCorrect: true },
          { text: "Neptune", isCorrect: false },
          { text: "Uranus", isCorrect: false }
        ]
      },
      {
        question: "What is the chemical symbol for iron?",
        options: [
          { text: "Fe", isCorrect: true },
          { text: "Ir", isCorrect: false },
          { text: "In", isCorrect: false },
          { text: "Fi", isCorrect: false }
        ]
      },
      {
        question: "Which element has the atomic number 1?",
        options: [
          { text: "Helium", isCorrect: false },
          { text: "Hydrogen", isCorrect: true },
          { text: "Lithium", isCorrect: false },
          { text: "Carbon", isCorrect: false }
        ]
      },
      {
        question: "What is the chemical symbol for copper?",
        options: [
          { text: "Cu", isCorrect: true },
          { text: "Co", isCorrect: false },
          { text: "Cp", isCorrect: false },
          { text: "Cr", isCorrect: false }
        ]
      },
      {
        question: "Which planet is known as the Morning Star?",
        options: [
          { text: "Mars", isCorrect: false },
          { text: "Venus", isCorrect: true },
          { text: "Mercury", isCorrect: false },
          { text: "Jupiter", isCorrect: false }
        ]
      },
      {
        question: "What is the chemical symbol for lead?",
        options: [
          { text: "Pb", isCorrect: true },
          { text: "Ld", isCorrect: false },
          { text: "Le", isCorrect: false },
          { text: "Pl", isCorrect: false }
        ]
      },
      {
        question: "Which is the smallest planet in our solar system?",
        options: [
          { text: "Venus", isCorrect: false },
          { text: "Mars", isCorrect: false },
          { text: "Mercury", isCorrect: true },
          { text: "Earth", isCorrect: false }
        ]
      },
      {
        question: "What is the chemical symbol for mercury?",
        options: [
          { text: "Hg", isCorrect: true },
          { text: "Me", isCorrect: false },
          { text: "Mc", isCorrect: false },
          { text: "My", isCorrect: false }
        ]
      },
      {
        question: "Which planet has the most moons?",
        options: [
          { text: "Saturn", isCorrect: true },
          { text: "Jupiter", isCorrect: false },
          { text: "Uranus", isCorrect: false },
          { text: "Neptune", isCorrect: false }
        ]
      },
      {
        question: "What is the chemical symbol for tin?",
        options: [
          { text: "Sn", isCorrect: true },
          { text: "Ti", isCorrect: false },
          { text: "Tn", isCorrect: false },
          { text: "Si", isCorrect: false }
        ]
      },
      {
        question: "Which planet is known as the Blue Planet?",
        options: [
          { text: "Venus", isCorrect: false },
          { text: "Earth", isCorrect: true },
          { text: "Neptune", isCorrect: false },
          { text: "Uranus", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Sports Trivia",
    description: "Test your knowledge of sports history and facts",
    category: "Sports",
    difficulty: "Easy",
    timeLimit: 30,
    isPublished: true,
    questions: [
      {
        question: "Which country won the first FIFA World Cup?",
        options: [
          { text: "Brazil", isCorrect: false },
          { text: "Uruguay", isCorrect: true },
          { text: "Argentina", isCorrect: false },
          { text: "Italy", isCorrect: false }
        ]
      },
      {
        question: "How many players are there in a standard basketball team on court?",
        options: [
          { text: "4", isCorrect: false },
          { text: "5", isCorrect: true },
          { text: "6", isCorrect: false },
          { text: "7", isCorrect: false }
        ]
      },
      {
        question: "Which sport is known as 'The Beautiful Game'?",
        options: [
          { text: "Cricket", isCorrect: false },
          { text: "Football", isCorrect: true },
          { text: "Tennis", isCorrect: false },
          { text: "Rugby", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Geography Challenge",
    description: "Test your knowledge of world geography",
    category: "Geography",
    difficulty: "Medium",
    timeLimit: 45,
    isPublished: true,
    questions: [
      {
        question: "Which is the largest continent by area?",
        options: [
          { text: "Africa", isCorrect: false },
          { text: "Asia", isCorrect: true },
          { text: "North America", isCorrect: false },
          { text: "Europe", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Japan?",
        options: [
          { text: "Seoul", isCorrect: false },
          { text: "Beijing", isCorrect: false },
          { text: "Tokyo", isCorrect: true },
          { text: "Bangkok", isCorrect: false }
        ]
      },
      {
        question: "Which is the longest river in the world?",
        options: [
          { text: "Amazon", isCorrect: false },
          { text: "Nile", isCorrect: true },
          { text: "Yangtze", isCorrect: false },
          { text: "Mississippi", isCorrect: false }
        ]
      },
      {
        question: "Which is the largest ocean in the world?",
        options: [
          { text: "Atlantic", isCorrect: false },
          { text: "Indian", isCorrect: false },
          { text: "Pacific", isCorrect: true },
          { text: "Arctic", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Brazil?",
        options: [
          { text: "Rio de Janeiro", isCorrect: false },
          { text: "São Paulo", isCorrect: false },
          { text: "Brasília", isCorrect: true },
          { text: "Salvador", isCorrect: false }
        ]
      },
      {
        question: "Which is the highest mountain in the world?",
        options: [
          { text: "K2", isCorrect: false },
          { text: "Mount Everest", isCorrect: true },
          { text: "Kangchenjunga", isCorrect: false },
          { text: "Lhotse", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Australia?",
        options: [
          { text: "Sydney", isCorrect: false },
          { text: "Melbourne", isCorrect: false },
          { text: "Canberra", isCorrect: true },
          { text: "Brisbane", isCorrect: false }
        ]
      },
      {
        question: "Which is the largest desert in the world?",
        options: [
          { text: "Gobi", isCorrect: false },
          { text: "Sahara", isCorrect: true },
          { text: "Arabian", isCorrect: false },
          { text: "Antarctic", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of India?",
        options: [
          { text: "Mumbai", isCorrect: false },
          { text: "New Delhi", isCorrect: true },
          { text: "Bangalore", isCorrect: false },
          { text: "Kolkata", isCorrect: false }
        ]
      },
      {
        question: "Which is the largest lake in the world by surface area?",
        options: [
          { text: "Superior", isCorrect: false },
          { text: "Victoria", isCorrect: false },
          { text: "Caspian Sea", isCorrect: true },
          { text: "Michigan", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Russia?",
        options: [
          { text: "St. Petersburg", isCorrect: false },
          { text: "Moscow", isCorrect: true },
          { text: "Novosibirsk", isCorrect: false },
          { text: "Kazan", isCorrect: false }
        ]
      },
      {
        question: "Which is the largest island in the world?",
        options: [
          { text: "Madagascar", isCorrect: false },
          { text: "Borneo", isCorrect: false },
          { text: "Greenland", isCorrect: true },
          { text: "New Guinea", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Egypt?",
        options: [
          { text: "Alexandria", isCorrect: false },
          { text: "Cairo", isCorrect: true },
          { text: "Luxor", isCorrect: false },
          { text: "Aswan", isCorrect: false }
        ]
      },
      {
        question: "Which is the deepest ocean trench in the world?",
        options: [
          { text: "Java Trench", isCorrect: false },
          { text: "Puerto Rico Trench", isCorrect: false },
          { text: "Mariana Trench", isCorrect: true },
          { text: "Tonga Trench", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Canada?",
        options: [
          { text: "Toronto", isCorrect: false },
          { text: "Vancouver", isCorrect: false },
          { text: "Ottawa", isCorrect: true },
          { text: "Montreal", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Literature Quiz",
    description: "Test your knowledge of classic and modern literature",
    category: "Literature",
    difficulty: "Hard",
    timeLimit: 60,
    isPublished: true,
    questions: [
      {
        question: "Who wrote 'To Kill a Mockingbird'?",
        options: [
          { text: "Ernest Hemingway", isCorrect: false },
          { text: "Harper Lee", isCorrect: true },
          { text: "Mark Twain", isCorrect: false },
          { text: "F. Scott Fitzgerald", isCorrect: false }
        ]
      },
      {
        question: "Which Shakespeare play features the character Hamlet?",
        options: [
          { text: "Macbeth", isCorrect: false },
          { text: "Romeo and Juliet", isCorrect: false },
          { text: "Hamlet", isCorrect: true },
          { text: "Othello", isCorrect: false }
        ]
      },
      {
        question: "Who is the author of '1984'?",
        options: [
          { text: "George Orwell", isCorrect: true },
          { text: "Aldous Huxley", isCorrect: false },
          { text: "Ray Bradbury", isCorrect: false },
          { text: "Kurt Vonnegut", isCorrect: false }
        ]
      },
      {
        question: "Who wrote 'Pride and Prejudice'?",
        options: [
          { text: "Jane Austen", isCorrect: true },
          { text: "Charlotte Brontë", isCorrect: false },
          { text: "Emily Brontë", isCorrect: false },
          { text: "Virginia Woolf", isCorrect: false }
        ]
      },
      {
        question: "Which Shakespeare play features the character Macbeth?",
        options: [
          { text: "Macbeth", isCorrect: true },
          { text: "Hamlet", isCorrect: false },
          { text: "King Lear", isCorrect: false },
          { text: "Othello", isCorrect: false }
        ]
      },
      {
        question: "Who wrote 'The Great Gatsby'?",
        options: [
          { text: "F. Scott Fitzgerald", isCorrect: true },
          { text: "Ernest Hemingway", isCorrect: false },
          { text: "John Steinbeck", isCorrect: false },
          { text: "William Faulkner", isCorrect: false }
        ]
      },
      {
        question: "Which Shakespeare play features the character Romeo?",
        options: [
          { text: "Romeo and Juliet", isCorrect: true },
          { text: "A Midsummer Night's Dream", isCorrect: false },
          { text: "The Tempest", isCorrect: false },
          { text: "Twelfth Night", isCorrect: false }
        ]
      },
      {
        question: "Who wrote 'The Catcher in the Rye'?",
        options: [
          { text: "J.D. Salinger", isCorrect: true },
          { text: "Jack Kerouac", isCorrect: false },
          { text: "William Burroughs", isCorrect: false },
          { text: "Allen Ginsberg", isCorrect: false }
        ]
      },
      {
        question: "Which Shakespeare play features the character Iago?",
        options: [
          { text: "Othello", isCorrect: true },
          { text: "Macbeth", isCorrect: false },
          { text: "King Lear", isCorrect: false },
          { text: "Hamlet", isCorrect: false }
        ]
      },
      {
        question: "Who wrote 'The Hobbit'?",
        options: [
          { text: "J.R.R. Tolkien", isCorrect: true },
          { text: "C.S. Lewis", isCorrect: false },
          { text: "George R.R. Martin", isCorrect: false },
          { text: "Terry Pratchett", isCorrect: false }
        ]
      },
      {
        question: "Which Shakespeare play features the character King Lear?",
        options: [
          { text: "King Lear", isCorrect: true },
          { text: "Macbeth", isCorrect: false },
          { text: "Hamlet", isCorrect: false },
          { text: "Othello", isCorrect: false }
        ]
      },
      {
        question: "Who wrote 'The Lord of the Rings'?",
        options: [
          { text: "J.R.R. Tolkien", isCorrect: true },
          { text: "C.S. Lewis", isCorrect: false },
          { text: "George R.R. Martin", isCorrect: false },
          { text: "Terry Pratchett", isCorrect: false }
        ]
      },
      {
        question: "Which Shakespeare play features the character Prospero?",
        options: [
          { text: "The Tempest", isCorrect: true },
          { text: "A Midsummer Night's Dream", isCorrect: false },
          { text: "The Winter's Tale", isCorrect: false },
          { text: "Cymbeline", isCorrect: false }
        ]
      },
      {
        question: "Who wrote 'The Chronicles of Narnia'?",
        options: [
          { text: "C.S. Lewis", isCorrect: true },
          { text: "J.R.R. Tolkien", isCorrect: false },
          { text: "George R.R. Martin", isCorrect: false },
          { text: "Terry Pratchett", isCorrect: false }
        ]
      },
      {
        question: "Which Shakespeare play features the character Puck?",
        options: [
          { text: "A Midsummer Night's Dream", isCorrect: true },
          { text: "The Tempest", isCorrect: false },
          { text: "The Winter's Tale", isCorrect: false },
          { text: "Cymbeline", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Computer Science Fundamentals",
    description: "Test your knowledge of basic computer science concepts",
    category: "Computer Science",
    difficulty: "Medium",
    timeLimit: 45,
    isPublished: true,
    questions: [
      {
        question: "What is the binary number system?",
        options: [
          { text: "A number system with base 2", isCorrect: true },
          { text: "A number system with base 10", isCorrect: false },
          { text: "A number system with base 16", isCorrect: false },
          { text: "A number system with base 8", isCorrect: false }
        ]
      },
      {
        question: "What is the time complexity of binary search?",
        options: [
          { text: "O(n)", isCorrect: false },
          { text: "O(log n)", isCorrect: true },
          { text: "O(n²)", isCorrect: false },
          { text: "O(1)", isCorrect: false }
        ]
      },
      {
        question: "What is a stack data structure?",
        options: [
          { text: "LIFO (Last In First Out) structure", isCorrect: true },
          { text: "FIFO (First In First Out) structure", isCorrect: false },
          { text: "Random access structure", isCorrect: false },
          { text: "Circular structure", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of an operating system?",
        options: [
          { text: "To manage hardware and software resources", isCorrect: true },
          { text: "To only run applications", isCorrect: false },
          { text: "To store data", isCorrect: false },
          { text: "To connect to the internet", isCorrect: false }
        ]
      },
      {
        question: "What is a CPU?",
        options: [
          { text: "Central Processing Unit", isCorrect: true },
          { text: "Computer Personal Unit", isCorrect: false },
          { text: "Central Program Unit", isCorrect: false },
          { text: "Computer Processing Unit", isCorrect: false }
        ]
      },
      {
        question: "What is RAM?",
        options: [
          { text: "Random Access Memory", isCorrect: true },
          { text: "Read Access Memory", isCorrect: false },
          { text: "Random Available Memory", isCorrect: false },
          { text: "Read Available Memory", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of a compiler?",
        options: [
          { text: "To translate high-level code to machine code", isCorrect: true },
          { text: "To run the program", isCorrect: false },
          { text: "To debug the program", isCorrect: false },
          { text: "To store the program", isCorrect: false }
        ]
      },
      {
        question: "What is an algorithm?",
        options: [
          { text: "A step-by-step procedure to solve a problem", isCorrect: true },
          { text: "A programming language", isCorrect: false },
          { text: "A computer program", isCorrect: false },
          { text: "A data structure", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of a database?",
        options: [
          { text: "To store and manage data", isCorrect: true },
          { text: "To run programs", isCorrect: false },
          { text: "To connect to the internet", isCorrect: false },
          { text: "To display graphics", isCorrect: false }
        ]
      },
      {
        question: "What is a network protocol?",
        options: [
          { text: "A set of rules for data communication", isCorrect: true },
          { text: "A type of computer", isCorrect: false },
          { text: "A programming language", isCorrect: false },
          { text: "A data structure", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of an IP address?",
        options: [
          { text: "To identify devices on a network", isCorrect: true },
          { text: "To store data", isCorrect: false },
          { text: "To run programs", isCorrect: false },
          { text: "To display graphics", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of a firewall?",
        options: [
          { text: "To protect a network from unauthorized access", isCorrect: true },
          { text: "To store data", isCorrect: false },
          { text: "To run programs", isCorrect: false },
          { text: "To display graphics", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of encryption?",
        options: [
          { text: "To secure data transmission", isCorrect: true },
          { text: "To store data", isCorrect: false },
          { text: "To run programs", isCorrect: false },
          { text: "To display graphics", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of a cache?",
        options: [
          { text: "To speed up data access", isCorrect: true },
          { text: "To store data permanently", isCorrect: false },
          { text: "To run programs", isCorrect: false },
          { text: "To display graphics", isCorrect: false }
        ]
      },
      {
        question: "What is the purpose of a virtual machine?",
        options: [
          { text: "To run multiple operating systems on one computer", isCorrect: true },
          { text: "To store data", isCorrect: false },
          { text: "To run programs", isCorrect: false },
          { text: "To display graphics", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "World Capitals",
    description: "Test your knowledge of world capitals",
    category: "Geography",
    difficulty: "Medium",
    timeLimit: 45,
    isPublished: true,
    questions: [
      {
        question: "What is the capital of France?",
        options: [
          { text: "London", isCorrect: false },
          { text: "Paris", isCorrect: true },
          { text: "Berlin", isCorrect: false },
          { text: "Madrid", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Japan?",
        options: [
          { text: "Seoul", isCorrect: false },
          { text: "Beijing", isCorrect: false },
          { text: "Tokyo", isCorrect: true },
          { text: "Bangkok", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Brazil?",
        options: [
          { text: "Rio de Janeiro", isCorrect: false },
          { text: "São Paulo", isCorrect: false },
          { text: "Brasília", isCorrect: true },
          { text: "Salvador", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Australia?",
        options: [
          { text: "Sydney", isCorrect: false },
          { text: "Melbourne", isCorrect: false },
          { text: "Canberra", isCorrect: true },
          { text: "Brisbane", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of India?",
        options: [
          { text: "Mumbai", isCorrect: false },
          { text: "New Delhi", isCorrect: true },
          { text: "Bangalore", isCorrect: false },
          { text: "Kolkata", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Russia?",
        options: [
          { text: "St. Petersburg", isCorrect: false },
          { text: "Moscow", isCorrect: true },
          { text: "Novosibirsk", isCorrect: false },
          { text: "Kazan", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Egypt?",
        options: [
          { text: "Alexandria", isCorrect: false },
          { text: "Cairo", isCorrect: true },
          { text: "Luxor", isCorrect: false },
          { text: "Aswan", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Canada?",
        options: [
          { text: "Toronto", isCorrect: false },
          { text: "Vancouver", isCorrect: false },
          { text: "Ottawa", isCorrect: true },
          { text: "Montreal", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of South Korea?",
        options: [
          { text: "Busan", isCorrect: false },
          { text: "Seoul", isCorrect: true },
          { text: "Incheon", isCorrect: false },
          { text: "Daegu", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Argentina?",
        options: [
          { text: "Buenos Aires", isCorrect: true },
          { text: "Santiago", isCorrect: false },
          { text: "Lima", isCorrect: false },
          { text: "Bogotá", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Sweden?",
        options: [
          { text: "Oslo", isCorrect: false },
          { text: "Copenhagen", isCorrect: false },
          { text: "Stockholm", isCorrect: true },
          { text: "Helsinki", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Morocco?",
        options: [
          { text: "Casablanca", isCorrect: false },
          { text: "Rabat", isCorrect: true },
          { text: "Marrakech", isCorrect: false },
          { text: "Fez", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Vietnam?",
        options: [
          { text: "Ho Chi Minh City", isCorrect: false },
          { text: "Hanoi", isCorrect: true },
          { text: "Da Nang", isCorrect: false },
          { text: "Hue", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Greece?",
        options: [
          { text: "Thessaloniki", isCorrect: false },
          { text: "Athens", isCorrect: true },
          { text: "Sparta", isCorrect: false },
          { text: "Corinth", isCorrect: false }
        ]
      },
      {
        question: "What is the capital of Nigeria?",
        options: [
          { text: "Lagos", isCorrect: false },
          { text: "Abuja", isCorrect: true },
          { text: "Kano", isCorrect: false },
          { text: "Ibadan", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Classical Music",
    description: "Test your knowledge of classical music composers and works",
    category: "Music",
    difficulty: "Hard",
    timeLimit: 60,
    isPublished: true,
    questions: [
      {
        question: "Who composed 'Symphony No. 5'?",
        options: [
          { text: "Mozart", isCorrect: false },
          { text: "Beethoven", isCorrect: true },
          { text: "Bach", isCorrect: false },
          { text: "Tchaikovsky", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Four Seasons'?",
        options: [
          { text: "Vivaldi", isCorrect: true },
          { text: "Handel", isCorrect: false },
          { text: "Bach", isCorrect: false },
          { text: "Mozart", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Magic Flute'?",
        options: [
          { text: "Mozart", isCorrect: true },
          { text: "Beethoven", isCorrect: false },
          { text: "Wagner", isCorrect: false },
          { text: "Verdi", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Nutcracker'?",
        options: [
          { text: "Tchaikovsky", isCorrect: true },
          { text: "Stravinsky", isCorrect: false },
          { text: "Rachmaninoff", isCorrect: false },
          { text: "Prokofiev", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Well-Tempered Clavier'?",
        options: [
          { text: "Bach", isCorrect: true },
          { text: "Handel", isCorrect: false },
          { text: "Scarlatti", isCorrect: false },
          { text: "Couperin", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'Symphony No. 40'?",
        options: [
          { text: "Mozart", isCorrect: true },
          { text: "Haydn", isCorrect: false },
          { text: "Beethoven", isCorrect: false },
          { text: "Schubert", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Rite of Spring'?",
        options: [
          { text: "Stravinsky", isCorrect: true },
          { text: "Debussy", isCorrect: false },
          { text: "Ravel", isCorrect: false },
          { text: "Bartók", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Goldberg Variations'?",
        options: [
          { text: "Bach", isCorrect: true },
          { text: "Handel", isCorrect: false },
          { text: "Scarlatti", isCorrect: false },
          { text: "Couperin", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'Symphony No. 9' (Choral)?",
        options: [
          { text: "Beethoven", isCorrect: true },
          { text: "Mozart", isCorrect: false },
          { text: "Brahms", isCorrect: false },
          { text: "Mahler", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Marriage of Figaro'?",
        options: [
          { text: "Mozart", isCorrect: true },
          { text: "Rossini", isCorrect: false },
          { text: "Donizetti", isCorrect: false },
          { text: "Verdi", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Firebird'?",
        options: [
          { text: "Stravinsky", isCorrect: true },
          { text: "Rimsky-Korsakov", isCorrect: false },
          { text: "Tchaikovsky", isCorrect: false },
          { text: "Prokofiev", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Brandenburg Concertos'?",
        options: [
          { text: "Bach", isCorrect: true },
          { text: "Handel", isCorrect: false },
          { text: "Vivaldi", isCorrect: false },
          { text: "Corelli", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'Symphony No. 6' (Pathétique)?",
        options: [
          { text: "Tchaikovsky", isCorrect: true },
          { text: "Beethoven", isCorrect: false },
          { text: "Brahms", isCorrect: false },
          { text: "Mahler", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'The Art of Fugue'?",
        options: [
          { text: "Bach", isCorrect: true },
          { text: "Handel", isCorrect: false },
          { text: "Frescobaldi", isCorrect: false },
          { text: "Buxtehude", isCorrect: false }
        ]
      },
      {
        question: "Who composed 'Symphony No. 41' (Jupiter)?",
        options: [
          { text: "Mozart", isCorrect: true },
          { text: "Haydn", isCorrect: false },
          { text: "Beethoven", isCorrect: false },
          { text: "Schubert", isCorrect: false }
        ]
      }
    ]
  }
];

const seedQuizzes = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Get or create an admin user
    let adminUser = await User.findOne({ email: 'admin@example.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        isAdmin: true
      });
    }

    // Add createdBy field to each quiz and insert them
    for (const quiz of sampleQuizzes) {
      const quizWithCreator = {
        ...quiz,
        createdBy: adminUser._id
      };
      const insertedQuiz = await Quiz.create(quizWithCreator);
      console.log(`Successfully added quiz: ${insertedQuiz.title}`);
      console.log(`Number of questions: ${insertedQuiz.questions.length}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error seeding quizzes:', error);
    process.exit(1);
  }
};

seedQuizzes();