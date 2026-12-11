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
        const name = 'Mike Balo'
        const email = 'mikebalo@example.com'
        const username = 'mikebalo'
        const password = '111222333'
        const passwordRepeat = '111222333'

        return logic.registerUser(name, email, username, password, passwordRepeat)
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

    it('should fail if name is empty', () => {
        try {
            logic.registerUser('', 'mikebalo@example.com', 'mikebalo', '111222333', '111222333')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected registerUser to fail')
    })

    it('should fail if email is empty', () => {
        try {
            logic.registerUser('Mike Balo', '', 'mikebalo', '111222333', '111222333')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected registerUser to fail')
    })

    it('should fail if username is empty', () => {
        try {
            logic.registerUser('Mike Balo', 'mikebalo@example.com', '', '111222333', '111222333')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected registerUser to fail')
    })

    it('should fail if password is empty', () => {
        try {
            logic.registerUser('Mike Balo', 'mikebalo@example.com', 'mikebalo', '', '111222333')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected registerUser to fail')
    })

    it('should fail if passwordRepeat is empty', () => {
        try {
            logic.registerUser('Mike Balo', 'mikebalo@example.com', 'mikebalo', '111222333', '')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected registerUser to fail')
    })

    it('should fail if passwords do not match', () => {
        try {
            logic.registerUser('Mike Balo', 'mikebalo@example.com', 'mikebalo', '111222333', 'differentPassword')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected registerUser to fail')
    })

    it('should fail if email already exists', () => {
        const name = 'Mike Balo'
        const email = 'mikebalo@example.com'
        const username = 'mikebalo'
        const password = '111222333'
        const passwordRepeat = '111222333'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return logic.registerUser('Another User', email, 'anotheruser', password, passwordRepeat)
                    .then(() => {
                        throw new Error('Expected registerUser to fail')
                    })
                    .catch(error => {
                        expect(error).to.have.property('name', 'DuplicityError')
                    })
            })
    })

    it('should fail if username already exists', () => {
        const name = 'Mike Balo'
        const email = 'mikebalo@example.com'
        const username = 'mikebalo'
        const password = '111222333'
        const passwordRepeat = '111222333'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return logic.registerUser('Another User', 'another@example.com', username, password, passwordRepeat)
                    .then(() => {
                        throw new Error('Expected registerUser to fail')
                    })
                    .catch(error => {
                        expect(error).to.have.property('name', 'DuplicityError')
                    })
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})