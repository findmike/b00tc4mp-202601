import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User } from '../data/index.js'

describe('modifyUserUsername', () => {
    before(() => {
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        return User.deleteMany({})
    })

    it('should modify the username of an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        const newUsername = 'newjohndoe'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.modifyUserUsername(user._id.toString(), newUsername)
                            .then(() => {
                                return User.findById(user._id)
                                    .then(result => {
                                        expect(result).to.exist
                                        expect(result.username).to.equal(newUsername)
                                    })
                            })
                    })
            })
    })

    it('should fail if userId is empty', () => {
        try {
            logic.modifyUserUsername('', 'newUsername')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyUserUsername to fail')
    })

    it('should fail if username is empty', () => {
        try {
            logic.modifyUserUsername('someUserId', '')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyUserUsername to fail')
    })

    it('should fail if user does not exist', () => {
        const userId = new mongoose.Types.ObjectId().toString()

        return logic.modifyUserUsername(userId, 'newUsername')
            .then(() => {
                throw new Error('Expected modifyUserUsername to fail')
            })
            .catch(error => {
                expect(error).to.have.property('name', 'NotFoundError')
            })
    })

    it('should fail if username already exists', () => {
        const name1 = 'John Doe'
        const email1 = 'john.doe@example.com'
        const username1 = 'johndoe'

        const name2 = 'Jane Doe'
        const email2 = 'jane.doe@example.com'
        const username2 = 'janedoe'

        const password = 'password123'
        const passwordRepeat = 'password123'

        return logic.registerUser(name1, email1, username1, password, passwordRepeat)
            .then(() => {
                return logic.registerUser(name2, email2, username2, password, passwordRepeat)
                    .then(() => {
                        return User.findOne({ email: email2 })
                            .then(user => {
                                return logic.modifyUserUsername(user._id.toString(), username1)
                                    .then(() => {
                                        throw new Error('Expected modifyUserUsername to fail')
                                    })
                                    .catch(error => {
                                        expect(error).to.have.property('name', 'DuplicityError')
                                    })
                            })
                    })
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})