CREATE TABLE "initiative_needs" (
	"initiative_id" text NOT NULL,
	"position" integer NOT NULL,
	"body" text NOT NULL,
	CONSTRAINT "initiative_needs_initiative_id_position_pk" PRIMARY KEY("initiative_id","position")
);
--> statement-breakpoint
ALTER TABLE "initiative_needs" ADD CONSTRAINT "initiative_needs_initiative_id_initiatives_id_fk" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;