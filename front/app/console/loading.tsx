export default function ConsoleLoading() {
  return (
    <div className="soft-panel rounded-[28px] p-10">
      <div className="flex items-center gap-3 text-base-content/65">
        <span className="loading loading-spinner loading-md" />
        <span>控制台加载中...</span>
      </div>
    </div>
  );
}
