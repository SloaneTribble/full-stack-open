const mongoUsername = process.argv[2]

const mongoPassword = process.argv[3]

const url = `mongodb+srv://${mongoUsername}:${mongoPassword}@cluster0.ok0jytm.mongodb.net/`

const mongoose = require('mongoose')

if (process.argv.length < 4) {
  console.log('please give username and password as arguments')
  process.exit(1)
}

mongoose.set('strictQuery',false)

mongoose.connect(url, { family: 4 })

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
  id: String,
})

const Person = mongoose.model('Person', personSchema)

const person = new Person({
  name: 'Jilly McGilly',
  number: '123-312',
  id: '123456'
})
 
person.save().then(result => {
  console.log('person saved!')
  mongoose.connection.close()
})