import { User } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError } from '../errors.js'

export const getUserAvatar = function (userId) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return user.avatar
        })
}