import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User } from '../data/index.js'
import { ValidationError } from '../errors.js'

describe('modifyUserName', () => {
    before(() => {
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        return User.deleteMany({})
    })

    it('should modify the name of an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        const newName = 'John Smith'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.modifyUserName(user._id.toString(), newName)
                            .then(() => {
                                return User.findById(user._id)
                                    .then(result => {
                                        expect(result).to.exist
                                        expect(result.name).to.equal(newName)
                                    })
                            })
                    })
            })
    })

    it('should fail if userId is empty', () => {
        expect(() => logic.modifyUserName('', 'New Name')).to.throw(ValidationError, 'userId is empty')
    })

    it('should fail if name is empty', () => {
        expect(() => logic.modifyUserName('someUserId', '')).to.throw(ValidationError, 'name is empty')
    })

    it('should fail if user does not exist', () => {
        const userId = new mongoose.Types.ObjectId().toString()

        return logic.modifyUserName(userId, 'New Name')
            .then(() => {
                throw new Error('Expected modifyUserName to fail')
            })
            .catch(error => {
                expect(error).to.have.property('name', 'NotFoundError')
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})