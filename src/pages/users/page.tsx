import { Suspense, useActionState, useOptimistic } from "react";
import { User } from "../../shared/api";
import { ErrorBoundary } from "react-error-boundary";
import { CreateUserAction, DeleteUserAction } from "./actions";
import { useUsers } from "./use-users";

export function UsersPage() {
  const { useUsersList, createUserAction, deleteUserAction } = useUsers();

  return (
    <main className="container mx-auto p-4 pt-10 flex flex-col gap-4">
      <h1 className="text-3xl font-bold underline">Users</h1>
      <CreateUserForm createUserAction={createUserAction} />
      <ErrorBoundary
        fallbackRender={(e) => (
          <div className="text-red-500 font-bold bg-red-100 px-4 py-2 rounded-md text-center">
            Something went wrong ⛔⚠️ {JSON.stringify(e)}
          </div>
        )}
      >
        <Suspense fallback={<div>Loading...</div>}>
          <UsersList
            useUsersList={useUsersList}
            deleteUserAction={deleteUserAction}
          />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}

export function CreateUserForm({
  createUserAction,
}: {
  createUserAction: CreateUserAction;
}) {
  const [state, dispatch] = useActionState(createUserAction, {
    email: "",
  });

  const [optimisticState] = useOptimistic(state)

  return (
    <form className="flex gap-2" action={dispatch}>
      <input
        name="email"
        type="email"
        className="border p-2 rounded"
        defaultValue={optimisticState.email}
      />
      <button
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded cursor-pointer disabled:bg-gray-400"
        type="submit"
      >
        Add
      </button>
      {optimisticState.error && (
        <div className="text-red-500 font-bold bg-red-100 px-4 py-2 rounded-md text-center">
          {optimisticState.error}
        </div>
      )}
    </form>
  );
}

export function UsersList({
  useUsersList,
  deleteUserAction,
}: {
  deleteUserAction: DeleteUserAction;
  useUsersList: () => User[];
}) {
  const users = useUsersList();

  return (
    <div className="flex flex-col">
      {users.map((user) => (
        <UserCard
          user={user}
          deleteUserAction={deleteUserAction}
          key={user.id}
        />
      ))}
    </div>
  );
}

export function UserCard({
  user,
  deleteUserAction,
}: {
  user: User;
  deleteUserAction: DeleteUserAction;
}) {
  const [state, handleDelete] = useActionState(deleteUserAction, {});

  return (
    <div className="border p-2 my-2 rounded bg-gray-100 flex justify-between items-center gap-x-5">
      {user.email}

      <form action={handleDelete}>
        <input type="hidden" name="id" value={user.id} />
        <button
          className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          type="submit"
        >
          Delete{" "}
          {state.error && <div className="text-red-500">{state.error}</div>}
        </button>
      </form>
    </div>
  );
}
