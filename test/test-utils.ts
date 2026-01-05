import { HttpStatus, INestApplication } from '@nestjs/common'
import request from 'supertest'
import { createConnection, getConnection } from 'typeorm'

import { ROLE } from '../src/auth/constants/role.constant'
import { LoginInput } from '../src/auth/dtos/auth-login-input.dto'
import { AuthTokenOutput } from '../src/auth/dtos/auth-token-output.dto'
import { RequestContext } from '../src/shared/request-context/request-context.dto'
import { CreateUserInput } from '../src/user/dtos/user-create-input.dto'
import { UserOutput } from '../src/user/dtos/user-output.dto'
import { UserService } from '../src/user/services/user.service'

const TEST_DB_HOST = process.env.TEST_DB_HOST || 'localhost'
const TEST_DB_CONNECTION_NAME = 'e2e_test_connection'
export const TEST_DB_NAME = 'e2e_test_db'

export async function resetDBBeforeTest(): Promise<void> {
  // This overwrites the DB_NAME used in the SharedModule's TypeORM init.
  // All the tests will run against the e2e db due to this overwrite.
  process.env.DB_NAME = TEST_DB_NAME

  console.log(`Dropping ${TEST_DB_NAME} database and recreating it`)
  const connection = await createConnection({
    database: 'postgres',
    host: TEST_DB_HOST,
    name: TEST_DB_CONNECTION_NAME,
    password: 'example',
    port: 5432,
    type: 'postgres',
    username: 'root',
  })

  await connection.query(`drop database if exists ${TEST_DB_NAME}`)
  await connection.query(`create database ${TEST_DB_NAME}`)

  await connection.close()
}

export async function createDBEntities(): Promise<void> {
  console.log(`Creating entities in ${TEST_DB_NAME} database`)
  await createConnection({
    database: TEST_DB_NAME,
    entities: [`${__dirname}/../src/**/*.entity{.ts,.js}`],
    host: TEST_DB_HOST,
    name: TEST_DB_CONNECTION_NAME,
    password: 'example',
    port: 5432,
    synchronize: true,
    type: 'postgres',
    username: 'root',
  })
}

export async function seedAdminUser(app: INestApplication): Promise<{ adminUser: UserOutput, authTokenForAdmin: AuthTokenOutput }> {
  const defaultAdmin: CreateUserInput = {
    email: 'default-admin@example.com',
    isAccountDisabled: false,
    name: 'Default Admin User',
    password: 'default-admin-password',
    roles: [ROLE.ADMIN],
    username: 'default-admin',
  }

  const ctx = new RequestContext()

  // Creating Admin User
  const userService = app.get(UserService)
  const userOutput = await userService.createUser(ctx, defaultAdmin)

  const loginInput: LoginInput = {
    password: defaultAdmin.password,
    username: defaultAdmin.username,
  }

  // Logging in Admin User to get AuthToken
  const loginResponse = await request(app.getHttpServer())
    .post('/auth/login')
    .send(loginInput)
    .expect(HttpStatus.OK)

  const authTokenForAdmin: AuthTokenOutput = loginResponse.body.data

  const adminUser: UserOutput = JSON.parse(JSON.stringify(userOutput))

  return { adminUser, authTokenForAdmin }
}

export async function closeDBAfterTest(): Promise<void> {
  console.log(`Closing connection to ${TEST_DB_NAME} database`)
  const connection = await getConnection(TEST_DB_CONNECTION_NAME)

  await connection.close()
}
