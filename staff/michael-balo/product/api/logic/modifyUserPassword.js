import { User } from '../data/index.js'
import { ValidationError, NotFoundError, DatabaseError, CredentialsError } from '../errors.js'
import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10

export const modifyUserPassword = function (userId, password, newPassword, newPasswordRepeat) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')
    if (password.trim() === '') throw new ValidationError('password is empty')
    if (newPassword.trim() === '') throw new ValidationError('new password is empty')
    if (newPasswordRepeat.trim() === '') throw new ValidationError('new password repeat is empty')
    if (newPassword !== newPasswordRepeat) throw new ValidationError('new passwords do not match')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return bcrypt.compare(password, user.password)
                .catch(error => { throw new DatabaseError('Error comparing passwords', { cause: error }) })
                .then(match => {
                    if (!match) throw new CredentialsError('wrong password')

                    return bcrypt.hash(newPassword, SALT_ROUNDS)
                        .catch(error => { throw new DatabaseError('Error hashing new password', { cause: error }) })
                        .then(newPasswordHashed => {
                            return User.findByIdAndUpdate(userId, { password: newPasswordHashed })
                                .catch(error => { throw new DatabaseError('Error updating user password', { cause: error }) })
                                .then(() => { })
                        })
                })
        })
}