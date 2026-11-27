export function AuthFormSkeleton() {
  return (
    <div
      className="card mx-auto w-full max-w-md bg-base-200"
      aria-busy="true"
      aria-label="Carregando formulário"
    >
      <div className="card-body gap-3">
        <div className="skeleton h-8 w-32" />
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-10 w-full" />
      </div>
    </div>
  );
}
