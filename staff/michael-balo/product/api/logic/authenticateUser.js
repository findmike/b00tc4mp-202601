import { User } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError, CredentialsError } from '../errors.js'
import bcrypt from 'bcryptjs'

export const authenticateUser = function (username, password) {
    if (username.trim() === '') throw new ValidationError('username is empty')
    if (password.trim() === '') throw new ValidationError('password is empty')

    return User.findOne({ username: username })
        .catch(error => { throw new DatabaseError('Error finding user by username', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return bcrypt.compare(password, user.password)
                .catch(error => { throw new DatabaseError('Error comparing passwords', { cause: error }) })
                .then(match => {
                    if (!match) throw new CredentialsError('wrong password')

                    return user.id
              })
        })
}