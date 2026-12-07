import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User } from '../data/index.js'

describe('registerUser', () => {
    before(() => {
        // Connect to the test database
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        // Clear the users collection before each test
        return User.deleteMany({})
    })

    it('should register a new user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const confirmPassword = 'password123'

        return logic.registerUser(name, email, username, password, confirmPassword)
            .then(() => {
                // Add assertions here to verify the user was registered correctly
                return User.findOne({ email: email })
                    .then(user => {
                        expect(user).to.exist
                        expect(user.name).to.equal(name)
                        expect(user.username).to.equal(username)
                        expect(user.email).to.equal(email)
                    })
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})