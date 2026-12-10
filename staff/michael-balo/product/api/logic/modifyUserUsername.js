import { User } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError, DuplicityError } from '../errors.js'

export const modifyUserUsername = function (userId, username) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')
    if (username.trim() === '') throw new ValidationError('username is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return User.findByIdAndUpdate(userId, { username: username })
                .catch(error => {
                    if (error.code === 11000) {
                        throw new DuplicityError('username already exists')
                    }

                    throw new DatabaseError('Error updating user username', { cause: error })
                })
        })
}
