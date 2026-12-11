import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User } from '../data/index.js'

describe('authenticateUser', () => {
    before(() => {
        // Connect to the test database
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        // Clear the users collection before each test
        return User.deleteMany({})
    })

    it('should authenticate an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return logic.authenticateUser(username, password)
                    .then(userId => {
                        expect(userId).to.exist
                        expect(userId).to.be.a('string')
                    })
            })
    })

    // it('should fail if username is empty', () => {
    //     return logic.authenticateUser('', 'password123')
    //         .then(() => {
    //             throw new Error('Expected authentication to fail')
    //         })
    //         .catch(error => {
    //             expect(error).to.have.property('name', 'ValidationError')
    //         })
    // })

    it('should fail if username is empty', () => {
        try {
            logic.authenticateUser('', 'password123')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected authentication to fail')
    })

    // it('should fail if password is empty', () => {
    //     return logic.authenticateUser('johndoe', '')
    //         .then(() => {
    //             throw new Error('Expected authentication to fail')
    //         })
    //         .catch(error => {
    //             expect(error).to.have.property('name', 'ValidationError')
    //         })
    // })

    it('should fail if password is empty', () => {
        try {
            logic.authenticateUser('johndoe', '')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected authentication to fail')
    })

    it('should fail if user does not exist', () => {
        return logic.authenticateUser('nonexistent', 'password123')
            .then(() => {
                throw new Error('Expected authentication to fail')
            })
            .catch(error => {
                expect(error).to.have.property('name', 'NotFoundError')
            })
    })

    it('should fail if password is incorrect', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return logic.authenticateUser(username, 'wrongpassword')
                    .then(() => {
                        throw new Error('Expected authentication to fail')
                    })
                    .catch(error => {
                        expect(error).to.have.property('name', 'CredentialsError')
                    })
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})