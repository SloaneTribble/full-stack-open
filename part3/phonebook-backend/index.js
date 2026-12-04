require("dotenv").config();
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const app = express();

const Person = require("./models/person");

app.use(express.json());

// "whenever Express gets an HTTP GET request it will first check if the dist directory contains a file corresponding to the request's address"
app.use(express.static("dist"));

morgan.token("data", (req) => JSON.stringify(req.body));
app.use(
  morgan(":method :url :status :res[content-length] - :response-time ms :data"),
);

app.use(cors());

app.get("/info", (request, response) => {
  Person.find({}).then((persons) => {
    const numPersons = persons.length;
    const date = new Date().toUTCString();
    const infoMessage = `<div>Phonebook has info for ${numPersons} people. <p>Request received at ${date}</p></div>`;
    response.type("html");
    response.json(infoMessage);
  });
});

app.get("/api/persons", (request, response) => {
  Person.find({}).then((persons) => {
    response.json(persons);
  });
});

app.get("/api/persons/:id", (request, response) => {
  const id = request.params.id;
  console.log("Searching for person with id: ", id)

  Person.find({ _id: id }).then((person) => {
    if (person) {
    response.json(person);
  } else {
    response.status(404).end();
  }
  });

  
});

const getRandomIntString = (max) => {
  return Math.floor(Math.random() * max).toString();
};

const generateErrorResponse = (response, statusCode, message) => {
  return response.status(statusCode).json({
    error: message,
  });
};

app.post("/api/persons", (request, response) => {
  const body = request.body;
  if (!body.name) {
    return generateErrorResponse(response, 400, "name missing");
  }

  if (!body.number) {
    return generateErrorResponse(response, 400, "number missing");
  }

  // if (persons.find((person) => person.name === body.name)) {
  //   return generateErrorResponse(response, 400, "This name is already in use");
  // }

  // if (persons.find((person) => person.number === body.number)) {
  //   return generateErrorResponse(
  //     response,
  //     400,
  //     "This number is already in use",
  //   );
  // }

  const person = new Person({
    id: getRandomIntString(1000000),
    name: body.name,
    number: body.number || "No number provided",
  });

  person.save().then((result) => {
      console.log("person saved!");
    });

  response.json(person);
});

app.delete("/api/persons/:id", (request, response) => {
  const id = request.params.id;
  persons = persons.filter((person) => person.id !== id);
  response.status(204).end();
});

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
