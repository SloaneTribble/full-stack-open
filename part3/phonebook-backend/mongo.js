require("dotenv").config();

const mongoose = require("mongoose");

mongoose.set("strictQuery", false);

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
  id: String,
});

const Person = mongoose.model("Person", personSchema);

const getRandomIntString = (max) => {
  return Math.floor(Math.random() * max).toString();
};

const newPerson = (name, number) => {
  const person = new Person({
    name: name,
    number: number,
    id: getRandomIntString(1000000),
  });

  return person;
};

const addPersonToDB = (person) => {
  mongoose.connect(url, { family: 4 });
  person.save().then((result) => {
    console.log("person saved!");
    mongoose.connection.close();
  });
};

const fetchCurrentPersons = () => {
  mongoose.connect(url, { family: 4 });
  Person.find({}).then((result) => {
    console.log("Phonebook:");
    result.forEach((person) => {
      console.log(`${person.name} ${person.number}`);
    });
    mongoose.connection.close();
  });
};

if (process.argv.length !== 3 && process.argv.length !== 5) {
  console.log(
    "to see current entries, please give $MONGODB_URI as argument; to add entry, give the following arguments: $MONGODB_URI name(string) number(string",
  );
  process.exit(1);
}

const url = process.argv[2];

if (process.argv.length === 3) {
  fetchCurrentPersons();
}

if (process.argv.length === 5) {
  const newPersonName = process.argv[3];
  const newPersonNumber = process.argv[4];

  const person = newPerson(newPersonName, newPersonNumber);
  addPersonToDB(person);
}
