import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User } from '../data/index.js'
import { ValidationError } from '../errors.js'

describe('modifyUserAvatar', () => {
    before(() => {
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        return User.deleteMany({})
    })

    it('should modify the avatar of an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        const avatar = 'https://example.com/avatar.jpg'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.modifyUserAvatar(user._id.toString(), avatar)
                            .then(() => {
                                return User.findById(user._id)
                                    .then(result => {
                                        expect(result).to.exist
                                        expect(result.avatar).to.equal(avatar)
                                    })
                            })
                    })
            })
    })

    it('should fail if userId is empty', () => {
        expect(() => logic.modifyUserAvatar('', 'https://example.com/avatar.jpg')).to.throw(ValidationError, 'userId is empty')
    })

    it('should fail if avatar is empty', () => {
        expect(() => logic.modifyUserAvatar('someUserId', '')).to.throw(ValidationError, 'avatar is empty')
    })

    it('should fail if user does not exist', () => {
        const userId = new mongoose.Types.ObjectId().toString()

        return logic.modifyUserAvatar(userId, 'https://example.com/avatar.jpg')
            .then(() => {
                throw new Error('Expected modifyUserAvatar to fail')
            })
            .catch(error => {
                expect(error).to.have.property('name', 'NotFoundError')
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})
