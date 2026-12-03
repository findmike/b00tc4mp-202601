import { User } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError } from '../errors.js'

export const modifyUserEmail = function (userId, email) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')
    if (email.trim() === '') throw new ValidationError('email is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return User.findByIdAndUpdate(userId, { email: email })
                .catch(error => { throw new DatabaseError('Error updating user email', { cause: error }) })
                .then(() => { })
        })
}