import { ROLE } from './../../auth/constants/role.constant'
import { Action } from './action.constant'
import { Actor } from './actor.constant'

/**
 * Custom rule callback definition
 */
export type RuleCallback<Resource> = (
  resource: Resource,
  actor: Actor,
) => boolean

/**
 * ACL rule format
 */
export interface AclRule<Resource> {
  // list of actions permissible
  actions: Action[]

  // if rule for particular role or for all role
  role: ROLE

  // specific rule there or otherwise true
  ruleCallback?: RuleCallback<Resource>
}
