import { User } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError } from '../errors.js'

export const modifyUserName = function (userId, name) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')
    if (name.trim() === '') throw new ValidationError('name is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return User.findByIdAndUpdate(userId, { name: name })
                .catch(error => { throw new DatabaseError('Error updating user name', { cause: error }) })
                .then(() => { })
        })
}