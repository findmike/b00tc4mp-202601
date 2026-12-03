import { User } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError } from '../errors.js'

export const modifyUserAvatar = function (userId, avatar) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')
    if (avatar.trim() === '') throw new ValidationError('avatar is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return User.findByIdAndUpdate(userId, { avatar: avatar })
                .catch(error => { throw new DatabaseError('Error updating user avatar', { cause: error }) })
                .then(() => { })
        })
}