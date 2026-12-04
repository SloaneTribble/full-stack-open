require("dotenv").config();
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const app = express();

const Person = require("./models/person");

const generateErrorResponse = (response, statusCode, message) => {
  return response.status(statusCode).json({
    error: message,
  });
};

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } 

  next(error)
}

// "whenever Express gets an HTTP GET request it will first check if the dist directory contains a file corresponding to the request's address"
app.use(express.static("dist"));
app.use(express.json());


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

app.get('/api/persons/:id', (request, response, next) => {
  Person.findById(request.params.id)
    .then(person => {
      if (person) {
        response.json(person)
      } else {
        response.status(404).end()
      }
    })
    .catch(error => next(error))
})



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
    name: body.name,
    number: body.number || "No number provided",
  });

  person.save().then((result) => {
      console.log("person saved!");
    });

  response.json(person);
});

app.delete("/api/persons/:id", (request, response, next) => {
  const id = request.params.id;
  Person.findByIdAndDelete(id)
  // result callback parameter could be used for checking if a resource was actually deleted, and we could use that information for returning different status codes for the two cases
    .then(result => {
      response.status(204).end()
    })
    .catch(error => next(error))
});

app.put('/api/persons/:id', (request, response, next) => {
  console.log(request.body)
  const { name, number } = request.body

  Person.findById(request.params.id)
    .then(person => {
      if (!person) {
        return response.status(404).end()
      }

      person.number = number

      return person.save().then((updatedperson) => {
        response.json(updatedperson)
      })
    })
    .catch(error => next(error))
})

// put this after all endpoints are registered
app.use(unknownEndpoint)

// this has to be the last loaded middleware, also all the routes should be registered before this!
app.use(errorHandler)

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
