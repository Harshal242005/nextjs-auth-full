export default async function UserProfile({ params }: any) {
  const resolvedParams = await params;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      <h1>Profile</h1>
      <hr />
      <p className="text-4xl">Profile page</p>
      <span className="px-4 py-2 rounded bg-orange-500 text-white font-bold">
        {resolvedParams.id}
      </span>
    </div>
  );
}
