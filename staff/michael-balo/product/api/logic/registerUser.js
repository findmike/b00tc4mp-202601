import { User } from '../data/index.js'
import { ValidationError, DuplicityError, DatabaseError } from '../errors.js'
import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10

export const registerUser = function (name, email, username, password, passwordRepeat) {
    if (name.trim() === '') throw new ValidationError('name is empty')
    if (email.trim() === '') throw new ValidationError('email is empty')
    if (username.trim() === '') throw new ValidationError('username is empty')
    if (password.trim() === '') throw new ValidationError('password is empty')
    if (passwordRepeat.trim() === '') throw new ValidationError('passwordRepeat is empty')

    if (password !== passwordRepeat) throw new ValidationError('passwords do not match')

    return User.findOne({ email: email })
        .catch(error => { throw new DatabaseError('Error finding user by email', { cause: error }) })
        .then(user => {
            if (user) throw new DuplicityError('User with email already exists')

            return User.findOne({ username: username })
                .catch(error => { throw new DatabaseError('Error finding user by username', { cause: error }) })
                .then(user => {
                    if (user) throw new DuplicityError('user with username already exists')

                    return bcrypt.hash(password, SALT_ROUNDS)
                        .catch(error => { throw new DatabaseError('Error hashing password', { cause: error }) })
                        .then(hashedPassword => {
                            const user = {
                                name: name,
                                email: email,
                                username: username,
                                password: hashedPassword
                            }

                            return User.create(user)
                                .catch(error => { throw new DatabaseError('Error inserting user', { cause: error }) })
                                .then(() => { })
                        })
                })
        })
}
