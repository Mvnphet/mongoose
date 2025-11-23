import { CheckpointStep, StepType } from './types';

export const INITIAL_DB_DATA = [];

export const STEPS: CheckpointStep[] = [
  {
    id: StepType.SETUP,
    title: "1. Installation & Config",
    description: "Setup Mongoose, connect to MongoDB Atlas, and configure environment variables.",
    actionLabel: "Connect to DB",
    codeSnippet: `// .env
MONGO_URI='mongodb+srv://user:pass@cluster.mongodb.net/db?retryWrites=true&w=majority'

// server.js
require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true 
});`,
    explanation: "We store sensitive credentials in .env and use mongoose.connect() to establish a connection pool to our Atlas cluster."
  },
  {
    id: StepType.SCHEMA,
    title: "2. Create Person Schema",
    description: "Define the structure of your documents using a Mongoose Schema.",
    actionLabel: "Define Schema",
    codeSnippet: `const mongoose = require('mongoose');
const { Schema } = mongoose;

const personSchema = new Schema({
  name: { type: String, required: true },
  age: Number,
  favoriteFoods: [String]
});

const Person = mongoose.model('Person', personSchema);`,
    explanation: "Schemas map to a MongoDB collection and define the shape of the documents within that collection."
  },
  {
    id: StepType.CREATE_INSTANCE,
    title: "3. Create & Save Record",
    description: "Create a document instance and save it to the database.",
    actionLabel: "Execute .save()",
    codeSnippet: `const person = new Person({
  name: "John Doe",
  age: 25,
  favoriteFoods: ["Pizza", "Burger"]
});

person.save(function(err, data) {
  if (err) return console.error(err);
  console.log("Person saved!", data);
});`,
    explanation: "Creating an instance of a Model doesn't access the DB until you call .save()."
  },
  {
    id: StepType.CREATE_MANY,
    title: "4. Create Many Records",
    description: "Seed the database with multiple records efficiently using Model.create().",
    actionLabel: "Execute Model.create()",
    codeSnippet: `const arrayOfPeople = [
  { name: "Mary", age: 30, favoriteFoods: ["Sushi", "Burritos"] },
  { name: "Mary", age: 18, favoriteFoods: ["Steak"] },
  { name: "Bob", age: 50, favoriteFoods: ["Burritos", "Tacos"] }
];

Person.create(arrayOfPeople, (err, people) => {
  if (err) return console.error(err);
  console.log("Multiple people saved!", people);
});`,
    explanation: "Model.create() is a shortcut for creating new documents and saving them to the database in one go."
  },
  {
    id: StepType.FIND,
    title: "5. Find All (By Name)",
    description: "Search the database for all documents matching a criteria.",
    actionLabel: "Find 'Mary'",
    codeSnippet: `Person.find({ name: "Mary" }, (err, people) => {
  if (err) return console.error(err);
  console.log("Found people:", people);
});`,
    explanation: "Model.find() returns an array of documents matching the query object."
  },
  {
    id: StepType.FIND_ONE,
    title: "6. Find One (By Food)",
    description: "Return a single matching document from the database.",
    actionLabel: "Find One w/ 'Sushi'",
    codeSnippet: `const food = "Sushi";
Person.findOne({ favoriteFoods: food }, (err, person) => {
  if (err) return console.error(err);
  console.log("Found person:", person);
});`,
    explanation: "Model.findOne() returns the *first* document that matches the criteria, not an array."
  },
  {
    id: StepType.FIND_BY_ID,
    title: "7. Find By ID",
    description: "Locate a specific document by its unique _id.",
    actionLabel: "Find Random ID",
    codeSnippet: `const personId = "66a..."; // Some ObjectId

Person.findById(personId, (err, person) => {
  if (err) return console.error(err);
  console.log("Found by ID:", person);
});`,
    explanation: "Model.findById() is a convenience helper for Model.findOne({ _id: id })."
  },
  {
    id: StepType.UPDATE_CLASSIC,
    title: "8. Classic Update (Find, Edit, Save)",
    description: "Retrieve a document, modify it in memory, and save it back.",
    actionLabel: "Add 'Hamburger'",
    codeSnippet: `Person.findById(personId, (err, person) => {
  if (err) return console.error(err);
  
  person.favoriteFoods.push("hamburger");
  person.markModified('favoriteFoods'); // Required if Mixed type
  
  person.save((err, updatedPerson) => {
    if (err) return console.error(err);
    console.log("Updated person:", updatedPerson);
  });
});`,
    explanation: "This pattern is useful when you need to run complex logic on the document before saving it."
  },
  {
    id: StepType.FIND_ONE_UPDATE,
    title: "9. FindOneAndUpdate",
    description: "Find a document and update it in a single atomic operation.",
    actionLabel: "Set Age to 20",
    codeSnippet: `const personName = "John Doe";

Person.findOneAndUpdate(
  { name: personName },
  { age: 20 },
  { new: true }, // Important: return the modified doc
  (err, updatedPerson) => {
    if (err) return console.error(err);
    console.log("Updated age:", updatedPerson);
  }
);`,
    explanation: "{new: true} tells Mongoose to return the document *after* the update is applied. Default is before."
  },
  {
    id: StepType.DELETE_BY_ID,
    title: "10. Delete By ID",
    description: "Remove a specific document by its ID.",
    actionLabel: "Remove One ID",
    codeSnippet: `Person.findByIdAndRemove(personId, (err, removedPerson) => {
  if (err) return console.error(err);
  console.log("Removed:", removedPerson);
});`,
    explanation: "Finds a matching document, removes it, and passes the found document (if any) to the callback."
  },
  {
    id: StepType.REMOVE_MANY,
    title: "11. Remove Many",
    description: "Delete all documents matching a criteria.",
    actionLabel: "Remove all 'Mary'",
    codeSnippet: `Person.remove({ name: "Mary" }, (err, result) => {
  if (err) return console.error(err);
  console.log("Remove result:", result); 
  // Result contains { n: number, ok: number, deletedCount: number }
});`,
    explanation: "Note: In newer Mongoose versions, Model.deleteMany() is preferred over Model.remove()."
  },
  {
    id: StepType.CHAIN_QUERY,
    title: "12. Chain Search Helpers",
    description: "Build complex queries using method chaining.",
    actionLabel: "Execute Chain",
    codeSnippet: `Person.find({ favoriteFoods: "Burritos" })
  .sort({ name: 1 }) // Sort by name ascending
  .limit(2)          // Limit to 2 results
  .select("-age")    // Hide age
  .exec((err, data) => {
    if (err) return console.error(err);
    console.log("Chain results:", data);
  });`,
    explanation: "Mongoose allows chaining query helpers. The query is not executed until .exec() or a callback is passed."
  }
];