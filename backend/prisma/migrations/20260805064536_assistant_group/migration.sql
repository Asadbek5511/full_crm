-- CreateTable
CREATE TABLE "AssistantGroup" (
    "id" SERIAL NOT NULL,
    "groupId" INTEGER NOT NULL,
    "assistantId" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssistantGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AssistantGroup_groupId_assistantId_key" ON "AssistantGroup"("groupId", "assistantId");

-- AddForeignKey
ALTER TABLE "AssistantGroup" ADD CONSTRAINT "AssistantGroup_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "Group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistantGroup" ADD CONSTRAINT "AssistantGroup_assistantId_fkey" FOREIGN KEY ("assistantId") REFERENCES "Assistant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
